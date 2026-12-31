package esmeta.es.util.polyfill

import esmeta.*
import esmeta.es.builtin.{Model, PropKey}
import esmeta.spec.*
import esmeta.util.ManualInfo
import esmeta.util.BaseUtils.*
import esmeta.util.SystemUtils.*
import io.circe.yaml.scalayaml.parser as yamlParser

import java.io.File
import scala.collection.mutable.{Queue, Map as MMap, Set as MSet}

/** packager that turns generated polyfills into a usable CommonJS library */
object Packager {

  /** package polyfills into a CommonJS library rooted at `outDir`
    *
    * @param targets
    *   glob patterns selecting which built-ins to emit; all when empty
    * @param opt
    *   link optimized runtime implementations, matching the DSL-transformed
    *   generation the flag also turns on
    * @param skipped
    *   algorithms the generator dropped as unsupported, with the reason for
    *   each, which their stubs report
    */
  def apply(
    polyfills: List[Polyfill],
    outDir: String,
    targets: List[String] = Nil,
    opt: Boolean = false,
    skipped: Map[Head, String] = Map(),
    verbose: Boolean = false,
  ): Unit =
    new Packager(polyfills, outDir, targets, opt, skipped, verbose).generate

  /** abstract operations ESMeta cannot generate, backed by hand-written
    * implementations under `runtime/abstract/manual`
    */
  lazy val blacklist: Set[String] =
    val path = s"$POLYFILL_RESOURCE_DIR/blacklist.yaml"
    yamlParser
      .parse(readFile(path))
      .flatMap(_.as[List[String]])
      .fold(err => raise(s"failed to read $path: $err"), _.toSet)

  /** ESMeta's model of the intrinsics (`manuals/intrinsics`), keyed by the same
    * name as a built-in path, e.g. `Array.prototype[%Symbol.unscopables%]`
    *
    * The interpreter builds the initial realm from it, so it states what the
    * algorithms do not: the attributes of each property, a `length` the
    * parameter list does not imply, whether a built-in is a function or an
    * object its algorithm creates, and the aliases and constants on an object.
    */
  lazy val intrinsicModels: Map[String, Model] =
    ManualInfo.intrinsics.models.map(model => model.name -> model).toMap

  /** the attributes of a data property */
  case class Attrs(
    writable: Boolean,
    enumerable: Boolean,
    configurable: Boolean,
  )

  /** the attributes of a built-in method the model says nothing about */
  val methodAttrs: Attrs = Attrs(true, false, true)

  /** a data property in the model, e.g. `[FFT] "Map"` */
  private val dataProp = """\[([TF])([TF])([TF])\]\s*(.+)""".r

  /** the attributes and value text of a data property the model declares */
  def dataPropOf(owner: String, key: PropKey): Option[(Attrs, String)] =
    intrinsicModels
      .get(owner)
      .flatMap(_.nmap.collectFirst {
        case (`key`, dataProp(w, e, c, value)) =>
          (Attrs(w == "T", e == "T", c == "T"), value)
      })

  /** the name of an intrinsic's property, as a built-in path prints it */
  def memberName(owner: String, key: PropKey): String = key match
    case PropKey.Str(name) => s"$owner.$name"
    case PropKey.Sym(sym)  => s"$owner[%Symbol.$sym%]"

  /** a property key as JavaScript code */
  def keyCode(key: PropKey): String = key match
    case PropKey.Str(name) => s""""$name""""
    case PropKey.Sym(sym)  => s"Symbol.$sym"

  /** the statement defining a data property */
  def defineData(
    obj: String,
    key: String,
    value: String,
    attrs: Attrs,
  ): String =
    s"""Object.defineProperty($obj, $key, {
      |  value: $value,
      |  writable: ${attrs.writable},
      |  enumerable: ${attrs.enumerable},
      |  configurable: ${attrs.configurable},
      |});""".stripMargin

  /** kind of a polyfill, derived from its algorithm head */
  enum Kind:
    case AO, Obj, Method, Getter, Setter
    def isAO: Boolean = this == AO

  /** `require` of a relative module, as written in the hand-written runtime,
    * which uses either quote style
    */
  private val requirePattern =
    """require\(\s*["'](\.[^"']*)["']\s*\)""".r

  /** classify a polyfill by its algorithm head */
  def kindOf(head: Head): Kind =
    import BuiltinPath.*
    head match
      case BuiltinHead(path, _, _) =>
        path match
          case Base(_)                                 => Kind.Obj
          case Getter(_)                               => Kind.Getter
          case Setter(_)                               => Kind.Setter
          case NormalAccess(_, _) | SymbolAccess(_, _) => Kind.Method
      case _ => Kind.AO

  /** the module a polyfill is emitted as, relative to the library root */
  def moduleOf(head: Head): String = head match
    case NumericMethodHead(baseTy, name, _, _) =>
      s"abstract/${baseTy.normalizedName}${name.capitalize}"
    case BuiltinHead(path, _, _) => path.toString
    case _                       => s"abstract/${head.fname}"

  /** the object a built-in installs onto, and the property it installs */
  case class Target(base: String, member: String, bracketed: Boolean)

  /** intrinsics the language gives no name to, e.g. `%IteratorHelperPrototype%`
    *
    * The host has no object to install onto, so the library builds each one in
    * a hand-written `internal/<name>.js`, and both generated references and the
    * installers of its members address it as the internal symbol `IN__<name>`.
    */
  val unnamedIntrinsics: Set[String] =
    Set(
      "IteratorHelperPrototype",
      "WrapForValidIteratorPrototype",
      "StringIteratorPrototype",
      "ArrayIteratorPrototype",
      "MapIteratorPrototype",
      "SetIteratorPrototype",
      "AsyncFromSyncIteratorPrototype",
    )

  /** built-ins generated from scratch whose `prototype` object is older than
    * the constructor, mapped to the runtime module that provides it
    *
    * `%Iterator.prototype%` predates `Iterator` (as `%IteratorPrototype%`): the
    * host already builds generators and its own iterators on it, so the
    * constructor must reuse that object instead of creating a new one.
    */
  val existingPrototypes: Map[String, Polyfill.Dep] = Map(
    "Iterator" -> Polyfill.Dep.Internal("IteratorPrototype"),
  )

  /** derive the installation target from a built-in path */
  def targetOf(path: BuiltinPath): Target =
    import BuiltinPath.*
    val target = path match
      case Base(name)               => Target(name, "", false)
      case NormalAccess(base, name) => Target(base.toString, name, false)
      case SymbolAccess(base, symbol) =>
        Target(base.toString, s"Symbol.$symbol", true)
      case Getter(base) => targetOf(base)
      case Setter(base) => targetOf(base)
    if (unnamedIntrinsics(target.base))
      target.copy(base = Polyfill.Dep.Internal(target.base).symbol)
    else target

  /** compile a comma-separated glob list into a name predicate */
  def globFilter(patterns: List[String]): String => Boolean =
    if (patterns.isEmpty) _ => true
    else
      val regexes = patterns.map(pattern =>
        pattern.trim
          .split("\\*", -1)
          .map(java.util.regex.Pattern.quote)
          .mkString(".*")
          .r,
      )
      name => regexes.exists(_.matches(name))
}

class Packager(
  polyfills: List[Polyfill],
  outDir: String,
  targets: List[String],
  opt: Boolean,
  skipped: Map[Head, String],
  verbose: Boolean = false,
) {

  import Packager.*

  /** lines that are neither blank nor comments */
  private def sloc(content: String): Int =
    var inBlock = false
    content.linesIterator.count { line =>
      val t = line.trim
      if (inBlock) { inBlock = !t.contains("*/"); false }
      else if (t.startsWith("/*")) { inBlock = !t.contains("*/"); false }
      else t.nonEmpty && !t.startsWith("//")
    }

  /** emit the whole library */
  def generate: Unit =
    if (selected.isEmpty)
      raise(
        s"no built-in matches the requested target: ${targets.mkString(",")}",
      )
    mkdir(outDir, remove = outDir == POLYFILL_OUT_DIR)
    val emitted = installerFiles ++ generatedFiles ++ runtimeFiles ++ stubFiles
    emitted.foreach(dump)
    dump(indexFile)
    dump(packageFile)
    val all = selected.flatMap(e => e :: membersOf(e))
    def isAccessor(e: Entry): Boolean =
      e.kind == Kind.Getter || e.kind == Kind.Setter
    val accessors = all.count(isAccessor)
    val (manual, internal) =
      runtimeFiles.partition(_.module.startsWith("abstract/manual/"))
    println(s"- Packaged ${selected.length} built-ins into `$outDir`.")
    println(
      s"  ${all.length - accessors} built-in functions, $accessors accessors, " +
      s"${generatedFiles.length} generated abstract operations, " +
      s"${manual.length} manual abstract operations, " +
      s"${internal.length} internal modules" +
      (if (opt) " (optimized)" else ""),
    )
    if (verbose)
      def name(root: String): String =
        if (root.startsWith("IN__")) s"%${root.stripPrefix("IN__")}%" else root
      val byRoot = all
        .groupBy(e => name(rootOf(e)))
        .toList
        .map((root, es) =>
          (root, es.count(!isAccessor(_)), es.count(isAccessor)),
        )
        .sortBy((root, f, a) => (-(f + a), root))
      val width = byRoot.map(_._1.length).max
      println(s"    ${"".padTo(width, ' ')}  functions  accessors")
      for ((root, f, a) <- byRoot)
        println(f"    ${root.padTo(width, ' ')}  $f%9d  $a%9d")
      val auto = (indexFile :: installerFiles ++ generatedFiles ++ stubFiles)
        .map(o => sloc(body(o)))
        .sum
      val m = manual.map(o => sloc(body(o))).sum
      val i = internal.map(o => sloc(body(o))).sum
      println(
        s"  lines of code (non-blank, non-comment): $auto generated, " +
        s"${m + i} hand-written ($m manual AOs, $i internal), " +
        s"${auto + m + i} total",
      )
    if (unresolved.nonEmpty)
      println(s"- WARNING: ${unresolved.size} operations have no")
      println("  implementation; calls reaching them throw at runtime:")
      for ((module, referrer) <- unresolved.toList.sortBy(_._1))
        val reason = skippedByModule.get(module).fold("")(r => s", skipped: $r")
        println(s"    ${nameOf(module)} (named by $referrer$reason)")
    if (unprovidedSlots.nonEmpty)
      println(s"- WARNING: ${unprovidedSlots.size} internal slots have no")
      println("  workaround; objects the engine creates do not have them:")
      for ((slot, user) <- unprovidedSlots.toList.sortBy(_._1))
        println(s"    [[$slot]] (used by $user)")
    // A cycle is broken by deferring the edge that closes it, which this
    // packager can only do for the code it writes.
    val handWritten =
      cyclicEdges.filter((from, _) => !aoByModule.contains(from))
    if (handWritten.nonEmpty)
      println(s"- WARNING: ${handWritten.size} require cycles pass through a")
      println("  hand-written module, where the cycle cannot be broken here:")
      for ((from, to) <- handWritten.toList.sortBy(_._1))
        println(s"    $from -> $to")

  // ---------------------------------------------------------------------------
  // Classification
  // ---------------------------------------------------------------------------

  /** a polyfill paired with everything derived from its head */
  private case class Entry(poly: Polyfill) {
    val kind: Kind = kindOf(poly.head)
    lazy val module: String = moduleOf(poly.head)
    lazy val path: BuiltinPath = poly.head match
      case BuiltinHead(path, _, _) => path
      case head                    => raise(s"not a built-in: ${head.fname}")
    lazy val target: Target = targetOf(path)

    /** the property this member is installed as, as its owner's model declares
      * it
      */
    lazy val declared: Option[(Attrs, String)] =
      import BuiltinPath.*
      path match
        case NormalAccess(base, name) =>
          dataPropOf(base.toString, PropKey.Str(name))
        case SymbolAccess(base, sym) =>
          dataPropOf(base.toString, PropKey.Sym(sym))
        case _ => None

    /** whether the algorithm creates the property's value, which the model
      * shows as an object, e.g. `Array.prototype[%Symbol.unscopables%]`,
      * instead of being a built-in function itself
      */
    lazy val createsValue: Boolean =
      intrinsicModels
        .get(path.toString)
        .exists(!_.tname.endsWith("FunctionObject"))

    /** the `length` the model declares, when the parameter list implies
      * another, e.g. 1 for `String.fromCodePoint ( ...codePoints )`
      */
    lazy val lengthFix: Option[(Attrs, String)] = for {
      (attrs, value) <- dataPropOf(path.toString, PropKey.Str("length"))
      length = value.stripSuffix("f").toDouble.toInt
      if length != poly.params.count(_.kind == ParamKind.Normal)
    } yield (attrs, length.toString)

    /** the generated body */
    lazy val content: String = poly.toString

    /** a function expression for the generated body, bound to `_self` when the
      * body refers to the active function object
      */
    def function(fn: String): String =
      if (poly.usesSelf) s"(() => {var _self = $fn; return _self;})()"
      else fn

    /** operations the body calls, plus the object it installs onto when the
      * host does not provide it: the global object of a from-scratch built-in,
      * or an unnamed intrinsic the runtime builds
      */
    def deps: List[Polyfill.Dep] =
      if (kind == Kind.Obj)
        poly.deps ++ (Polyfill.Dep.Internal("Global") ::
        existingPrototypes.get(target.base).toList)
      else if (kind.isAO) poly.deps
      else if (NAMESPACES(target.base))
        poly.deps :+ Polyfill.Dep.Internal("Global")
      else
        unnamedIntrinsics
          .map(Polyfill.Dep.Internal(_))
          .find(_.symbol == target.base)
          .fold(poly.deps)(poly.deps :+ _)
  }

  private lazy val entries: List[Entry] = polyfills.map(Entry(_))

  private lazy val (aos, builtins) = entries.partition(_.kind.isAO)

  /** generated abstract operations, keyed by the module they are emitted as */
  private lazy val aoByModule: Map[String, Entry] =
    aos.map(entry => entry.module -> entry).toMap

  /** built-ins ESMeta constructs from scratch, e.g. `Map`, `Promise` */
  private lazy val fromScratch: List[Entry] =
    builtins.filter(_.kind == Kind.Obj)

  /** the root object of a member's base, e.g. `Map` for `Map.prototype.get` */
  private def rootOf(entry: Entry): String =
    entry.target.base.takeWhile(_ != '.')

  private lazy val (members, standalone) = builtins
    .filterNot(_.kind == Kind.Obj)
    .partition(entry => fromScratch.exists(_.target.base == rootOf(entry)))

  /** members of each from-scratch built-in, inlined into its installer */
  private def membersOf(base: Entry): List[Entry] =
    members.filter(rootOf(_) == base.target.base)

  /** the built-ins requested on the command line */
  private lazy val selected: List[Entry] =
    val matches = globFilter(targets)
    (standalone ++ fromScratch).filter(entry => matches(entry.module))

  /** standalone installers by module: a hand-written module may `require` one,
    * as `internal/IteratorHelperPrototype.js` loads the generated
    * `%IteratorHelperPrototype%.next` onto the object it builds
    */
  private lazy val installerByModule: Map[String, Entry] =
    standalone.map(entry => entry.module -> entry).toMap

  // ---------------------------------------------------------------------------
  // Reachability
  // ---------------------------------------------------------------------------

  /** modules reachable from the selected built-ins, and the modules that were
    * named but have neither a generated nor a hand-written implementation
    */
  private lazy val (reachable, unresolved) =
    val seen = MSet[String]()
    val missing = MMap[String, String]()
    val namedBy = MMap[String, String]()
    val queue = Queue[String]()
    def push(by: String)(module: String): Unit =
      if (!seen(module))
        seen += module
        namedBy(module) = by
        queue.enqueue(module)
    for {
      entry <- selected
      dep <- generatedDeps(entry.deps ++ membersOf(entry).flatMap(_.deps))
    } push(entry.module)(dep)
    while (queue.nonEmpty) do
      val module = queue.dequeue()
      aoByModule.get(module) match
        case Some(entry) => generatedDeps(entry.deps).foreach(push(module))
        case None =>
          installerByModule.get(module) match
            case Some(entry) => generatedDeps(entry.deps).foreach(push(module))
            case None =>
              runtimeFile(module) match
                case Some(file) =>
                  runtimeDeps(module, readFile(file.getPath))
                    .foreach(push(module))
                case None => missing(module) = namedBy.getOrElse(module, "?")
    (seen.toSet, missing.toMap)

  /** modules named by the dependencies of generated code */
  private def generatedDeps(deps: List[Polyfill.Dep]): List[String] =
    linked(deps).map(moduleFor).distinct

  /** the dependencies linked to a module, which slots are not */
  private def linked(deps: List[Polyfill.Dep]): List[Polyfill.Dep] =
    deps.filter { case _: Polyfill.Dep.Slot => false; case _ => true }

  /** internal slots the reachable code uses, with a module using each, that it
    * neither creates nor has a workaround for
    *
    * A slot is created by an internal slots list passed to a creator, or
    * managed by a reachable hand-written module naming it. A workaround for a
    * slot of objects only the engine creates (e.g. `[[RegExpMatcher]]`) is a
    * hand-written module `internal/slot/<name>`.
    */
  private lazy val unprovidedSlots: Map[String, String] =
    val code = selected.flatMap(entry => entry :: membersOf(entry)) ++
      reachable.toList.sorted.flatMap(aoByModule.get)
    val slots = for {
      entry <- code
      case Polyfill.Dep.Slot(name, created) <- entry.poly.deps
    } yield (name, created, entry.module)
    val created = slots.collect { case (name, true, _) => name }.toSet
    val handWritten = runtimeFiles.map(_.content).mkString
    slots
      .collect {
        case (name, false, module)
            if !created(name) &&
            !handWritten.contains(s"\"$name\"") &&
            runtimeFile(s"internal/slot/$name").isEmpty =>
          name -> module
      }
      .groupMapReduce(_._1)(_._2)((first, _) => first)

  /** modules named by `require` calls in the hand-written runtime */
  private def runtimeDeps(module: String, content: String): List[String] =
    val dir = parentOf(module)
    (for (m <- requirePattern.findAllMatchIn(content))
      yield normalize(s"$dir/${m.group(1)}")).toList.distinct

  /** the module a dependency resolves to, mirroring [[moduleOf]] */
  private def moduleFor(dep: Polyfill.Dep): String =
    import Polyfill.Dep.*
    def abstractOp(name: String): String =
      if (blacklist(name)) s"abstract/manual/$name" else s"abstract/$name"
    dep match
      case Internal(name)     => s"internal/$name"
      case AO(name)           => abstractOp(name)
      case Numeric(ty, name)  => abstractOp(s"$ty${name.capitalize}")
      case Enum(_)            => "internal/Enum"
      case WellKnownSymbol(_) => "internal/WellKnownSymbol"
      case Slot(name, _)      => raise(s"a slot is not a module: [[$name]]")

  // ---------------------------------------------------------------------------
  // Runtime assets
  // ---------------------------------------------------------------------------

  /** the hand-written file backing a module */
  private def runtimeFile(module: String): Option[File] =
    val optimized = File(s"$POLYFILL_RUNTIME_DIR/$module.opt.js")
    val baseline = File(s"$POLYFILL_RUNTIME_DIR/$module.js")
    if (opt && optimized.isFile) Some(optimized)
    else if (baseline.isFile) Some(baseline)
    else if (optimized.isFile) Some(optimized)
    else None

  private lazy val runtimeFiles: List[Out] = for {
    module <- reachable.toList.sorted
    if !aoByModule.contains(module)
    file <- runtimeFile(module)
  } yield Out(module, readFile(file.getPath), verbatim = true)

  /** a module ESMeta neither generates nor ships an implementation for */
  private lazy val stubFiles: List[Out] = for {
    module <- unresolved.keys.toList.sorted
  } yield
    val why = skippedByModule.get(module) match
      case Some(reason) => s"is not supported ($reason)"
      case None         => "is not implemented"
    Out(
      module,
      join(
        "// Neither generated by ESMeta nor implemented by hand.",
        s"""module.exports = function () {
          |  throw new Error("minipoly: ${nameOf(module)} $why");
          |};""".stripMargin,
      ),
    )

  /** reasons for the skipped algorithms, keyed by the module they would be */
  private lazy val skippedByModule: Map[String, String] =
    skipped.map((head, reason) => moduleOf(head) -> reason)

  // ---------------------------------------------------------------------------
  // Emission
  // ---------------------------------------------------------------------------

  private case class Out(
    module: String,
    content: String,
    verbatim: Boolean = false,
    ext: String = "js",
  )

  /** the text written for a module */
  private def body(out: Out): String =
    if (out.verbatim) out.content
    else s""""use strict";$LINE_SEP$LINE_SEP${out.content}"""

  private def dump(out: Out): Unit =
    dumpFile(
      body(out).stripSuffix(LINE_SEP) + LINE_SEP,
      s"$outDir/${out.module}.${out.ext}",
    )

  /** reachable abstract operations, exported as plain functions */
  private lazy val generatedFiles: List[Out] = for {
    module <- reachable.toList.sorted
    entry <- aoByModule.get(module)
  } yield Out(
    module,
    join(
      imports(entry.deps, module, parentOf(module)),
      s"module.exports = function _self${entry.content}",
    ),
  )

  /** one installer per selected built-in, plus the installers the runtime
    * reaches by `require`
    */
  private lazy val installerFiles: List[Out] =
    val chosen = selected.map(_.module).toSet
    val required = standalone.filter(entry =>
      reachable(entry.module) && !chosen(entry.module),
    )
    for (entry <- selected ++ required)
      yield entry.kind match
        case Kind.Obj => fromScratchFile(entry)
        case _        => standaloneFile(entry)

  /** a member installed onto an object the host already provides */
  private def standaloneFile(entry: Entry): Out =
    val Target(base, member, bracketed) = entry.target
    val guard = if (bracketed) s"$base[$member]" else s"$base.$member"
    Out(
      entry.module,
      join(
        imports(entry.deps, entry.module, parentOf(entry.module)),
        if (NAMESPACES(base)) createNamespace(base) else "",
        s"""if (!$guard) {
        |${shift(withAliases(entry), 1)}
        |}""".stripMargin,
      ),
    )

  /** the namespace objects of ECMA-262 on the global object: ordinary objects,
    * not constructors, so a host without one (e.g., Reflect before ES2015)
    * gets an empty one to install its members onto
    */
  private lazy val NAMESPACES = Set("Atomics", "JSON", "Math", "Reflect")

  private def createNamespace(base: String): String =
    s"""if (typeof $base === "undefined") {
      |  Object.defineProperty(IN__Global, "$base", {
      |    value: {},
      |    writable: true,
      |    enumerable: false,
      |    configurable: true,
      |  });
      |  if (typeof Symbol === "function" && Symbol.toStringTag) {
      |    Object.defineProperty($base, Symbol.toStringTag, {
      |      value: "$base",
      |      writable: false,
      |      enumerable: false,
      |      configurable: true,
      |    });
      |  }
      |}""".stripMargin

  /** the installation of a member that has aliases in the model: the member
    * and its aliases are one function, so where the host already has an alias
    * (e.g. Array.prototype[Symbol.iterator] without Array.prototype.values),
    * the member is that function; otherwise the member is installed, with the
    * aliases the host lacks. A working native is never replaced.
    */
  private def withAliases(entry: Entry): String =
    aliasKeys(entry) match
      case Nil => install(entry)
      case (key, _) :: _ =>
        val Target(base, member, bracketed) = entry.target
        val memberKey = if (bracketed) member else s""""$member""""
        val native = s"$base[${keyCode(key)}]"
        val attrs = entry.declared.fold(methodAttrs)(_._1)
        s"""if ($native) {
          |${shift(defineData(base, memberKey, native, attrs), 1)}
          |} else {
          |${shift(join(install(entry), aliases(entry)), 1)}
          |}""".stripMargin

  /** the keys of the aliases of a member on its object, with their attributes */
  private def aliasKeys(entry: Entry): List[(PropKey, Attrs)] =
    val Target(base, _, _) = entry.target
    val self = s"#INTRINSICS.${entry.path}"
    for {
      model <- intrinsicModels.get(base).toList
      (key, _) <- model.nmap
      if memberName(base, key) != entry.path.toString
      (attrs, value) <- dataPropOf(base, key).toList
      if value.stripSuffix(";").trim == self
    } yield (key, attrs)

  /** the properties the model declares as the same function as a member
    * installed onto an existing object, e.g. `Array.prototype[%Symbol.iterator%]`
    * for `Array.prototype.values`, each installed only where it is missing (a
    * from-scratch built-in gets them from `modelledProps`)
    */
  private def aliases(entry: Entry): String =
    val Target(base, member, bracketed) = entry.target
    val ref = if (bracketed) s"$base[$member]" else s"$base.$member"
    (for {
      (key, attrs) <- aliasKeys(entry)
      // like the member itself, an alias is installed only where the host
      // lacks it: a working native is never replaced
      aliasRef = s"$base[${keyCode(key)}]"
    } yield s"""if (!$aliasRef) {
      |${shift(defineData(base, keyCode(key), ref, attrs), 1)}
      |}""".stripMargin).mkString(LINE_SEP + LINE_SEP)

  /** a built-in ESMeta constructs from scratch, with its members inlined */
  private def fromScratchFile(entry: Entry): Out =
    val base = entry.target.base
    val existing = existingPrototypes.get(base)
    val own = membersOf(entry)
    val dir = parentOf(entry.module)
    // [[Construct]] of an ordinary function reads NewTarget.prototype before
    // its body runs, ahead of the steps the specification orders before it
    // (e.g. the IsCallable(executor) check of Promise). A derived class
    // constructor that returns its own object without calling super() reads
    // nothing, so the body runs first. Its `prototype` is fixed, so it is the
    // prototype of the built-in, which a built-in with an existing prototype
    // (Iterator) cannot use: that one stays a function.
    // a constructor the model chains to another constructor, e.g.
    // AggregateError to %Error%, inherits from it like the NativeErrors; it
    // stays a function, since it may be called without `new`
    val parent = intrinsicModels.get(base).flatMap(_.imap.collectFirst {
      case ("Prototype", s"#INTRINSICS.$name") if !name.contains('.') => name
    })
    val isClass = existing.isEmpty && parent.isEmpty
    val ctor =
      if (isClass) s"class $base extends Object { constructor${entry.content} }"
      else s"function $base${entry.content}"
    val prototype =
      if (isClass) ""
      else
        s"""
          |Object.defineProperty($base, "prototype", {
          |  value: ${existing.fold(s"Object.create(${parent.get}.prototype)")(_.symbol)},
          |  writable: false,
          |  enumerable: false,
          |  configurable: false,
          |});
          |""".stripMargin
    Out(
      entry.module,
      join(
        imports(entry.deps ++ own.flatMap(_.deps), entry.module, dir),
        if (entry.poly.usesSelf || isClass)
          s"var $base = ${entry.function(ctor)};"
        else ctor,
        // a class inherits from the class it extends, the constructor of the
        // specification from %Function.prototype%
        if (isClass)
          s"Object.setPrototypeOf($base, Function.prototype);"
        else parent.fold("")(p => s"Object.setPrototypeOf($base, $p);"),
        s"""Object.defineProperty(IN__Global, "$base", {
          |  value: $base,
          |  writable: true,
          |  enumerable: false,
          |  configurable: true,
          |});
          |
          |Object.defineProperty($base, "name", {
          |  value: "$base",
          |  writable: false,
          |  enumerable: false,
          |  configurable: true,
          |});
          |$prototype
          |Object.defineProperty($base.prototype, "constructor", {
          |  value: $base,
          |  writable: true,
          |  enumerable: false,
          |  configurable: true,
          |});""".stripMargin,
        lengthFix(entry, base),
        own.map(install).mkString(LINE_SEP + LINE_SEP),
        modelledProps(entry, own).mkString(LINE_SEP + LINE_SEP),
      ),
    )

  /** the properties the model declares on a from-scratch built-in and its
    * prototype besides its generated members: aliases of those members, e.g.
    * `Map.prototype[%Symbol.iterator%]`, and constants, e.g. its
    * `%Symbol.toStringTag%`
    */
  private def modelledProps(entry: Entry, own: List[Entry]): List[String] =
    val base = entry.target.base
    val generated = (entry :: own).map(_.path.toString).toSet
    // installed with the constructor itself
    val fixed =
      Set("constructor", "prototype", "length", "name").map(PropKey.Str(_))
    val intrinsicRef = "#INTRINSICS\\.(.+)".r
    def code(value: String): Option[String] = value match
      case str if str.startsWith("\"") => Some(str)
      case intrinsicRef(name) if generated(name) =>
        Some("""\[%Symbol\.(\w+)%\]""".r.replaceAllIn(name, "[Symbol.$1]"))
      case _ => None
    for {
      owner <- List(base, s"$base.prototype")
      model <- intrinsicModels.get(owner).toList
      (key, _) <- model.nmap
      // the prototype has its own `name` (e.g. "AggregateError")
      if !(if (owner == base) fixed(key) else key == PropKey.Str("constructor"))
      if !generated(memberName(owner, key))
      (attrs, value) <- dataPropOf(owner, key).toList
      valueCode <- code(value).toList
    } yield defineData(owner, keyCode(key), valueCode, attrs)

  /** the statement giving a built-in the `length` its model declares, when the
    * parameter list implies another
    */
  private def lengthFix(entry: Entry, ref: String): String =
    entry.lengthFix.fold("") { (attrs, length) =>
      defineData(ref, "\"length\"", length, attrs)
    }

  /** the property-installation statement for one built-in member */
  private def install(entry: Entry): String =
    val Target(base, member, bracketed) = entry.target
    val key = if (bracketed) member else s""""$member""""
    val label = if (bracketed) s"[$member]" else member
    val body = entry.content
    entry.kind match
      case Kind.Method =>
        val ref = if (bracketed) s"$base[$member]" else s"$base.$member"
        // a method takes its name from the key of the object literal
        val method =
          if (bracketed) s"({ [$member]$body })[$member]"
          else s"({ $member$body }).$member"
        // an algorithm creating the value runs once, at installation
        val value =
          if (entry.createsValue) s"(${entry.function(s"function $body")})()"
          else entry.function(method)
        val attrs = entry.declared.fold(methodAttrs)(_._1)
        join(defineData(base, key, value, attrs), lengthFix(entry, ref))
      case Kind.Getter | Kind.Setter =>
        val accessor = if (entry.kind == Kind.Getter) "get" else "set"
        val tmp = if (entry.kind == Kind.Getter) "tmpGetter" else "tmpSetter"
        s"""(function () {
          |  var $tmp = ${entry.function(s"function $body")};
          |  Object.defineProperty($tmp, "name", {
          |    value: "$accessor $label",
          |    writable: false,
          |    enumerable: false,
          |    configurable: true,
          |  });
          |  Object.defineProperty($base, $key, {
          |    $accessor: $tmp,
          |    enumerable: false,
          |    configurable: true,
          |  });
          |})();""".stripMargin
      case kind => raise(s"unexpected built-in kind: $kind")

  // ---------------------------------------------------------------------------
  // Entry points
  // ---------------------------------------------------------------------------

  private lazy val indexFile: Out = Out(
    "index",
    join(
      "// Installs the generated polyfills. Each module is side-effecting:" +
      LINE_SEP +
      "// a member of a host built-in is defined only when the host lacks it," +
      LINE_SEP +
      "// but a built-in generated from scratch (e.g., Map, Set, WeakMap," +
      LINE_SEP +
      "// WeakSet, Promise) always replaces the host's one.",
      selected
        .map(_.module)
        .sorted
        .map(module => s"""require("./$module");""")
        .mkString(LINE_SEP),
    ),
  )

  private lazy val packageFile: Out = Out(
    "package",
    s"""{
      |  "name": "minipoly",
      |  "version": "0.0.0",
      |  "description": "polyfills generated from ECMA-262 by ESMeta",
      |  "main": "index.js",
      |  "sideEffects": true,
      |  "license": "BSD-3-Clause"
      |}""".stripMargin,
    verbatim = true,
    ext = "json",
  )

  // ---------------------------------------------------------------------------
  // Dependency resolution
  // ---------------------------------------------------------------------------

  /** dependency edges that close a cycle in the module graph */
  private lazy val cyclicEdges: Set[(String, String)] =
    val onStack, done = MSet[String]()
    val edges = MSet[(String, String)]()
    def visit(module: String): Unit =
      onStack += module
      for (dep <- dependenciesOf(module))
        if (onStack(dep)) edges += (module -> dep)
        else if (!done(dep)) visit(dep)
      onStack -= module
      done += module
    reachable.toList.sorted.foreach(m => if (!done(m)) visit(m))
    edges.toSet

  /** dependencies declared by a module, whichever form it takes */
  private def dependenciesOf(module: String): List[String] =
    aoByModule.get(module) match
      case Some(entry) => generatedDeps(entry.deps)
      case None =>
        runtimeFile(module).toList
          .flatMap(f => runtimeDeps(module, readFile(f.getPath)))

  /** resolve every dependency into a `require` bound to its symbol */
  private def imports(
    deps: List[Polyfill.Dep],
    self: String,
    dir: String,
  ): String =
    val lines = for {
      dep <- linked(deps).distinct.sortBy(_.symbol)
      target = moduleFor(dep)
      path = relative(dir, target)
    } yield dep match
      case Polyfill.Dep.Enum(name) =>
        s"""var ${dep.symbol} = require("$path")("$name");"""
      case Polyfill.Dep.WellKnownSymbol(name) =>
        s"""var ${dep.symbol} = require("$path")("$name");"""
      case _ if cyclicEdges(self -> target) =>
        s"var ${dep.symbol} = function () " +
        s"""{ return require("$path").apply(this, arguments); };"""
      case _ => s"""var ${dep.symbol} = require("$path");"""
    lines.mkString(LINE_SEP)

  // ---------------------------------------------------------------------------
  // Path helpers
  // ---------------------------------------------------------------------------

  private def parentOf(module: String): String =
    module.lastIndexOf('/') match
      case -1 => ""
      case i  => module.take(i)

  private def nameOf(module: String): String =
    module.drop(module.lastIndexOf('/') + 1)

  /** collapse `.` and `..` segments into a library-root-relative module */
  private def normalize(path: String): String =
    path
      .split("/")
      .foldLeft(List[String]()) {
        case (acc, "" | ".") => acc
        case (acc, "..")     => acc.dropRight(1)
        case (acc, segment)  => acc :+ segment
      }
      .mkString("/")

  /** the `require` argument addressing `to` from a module inside `dir` */
  private def relative(dir: String, to: String): String =
    val from = if (dir.isEmpty) Nil else dir.split("/").toList
    val dest = to.split("/").toList
    val common = from.zip(dest).takeWhile(_ == _).length
    val ups = List.fill(from.length - common)("..")
    val downs = dest.drop(common)
    if (ups.isEmpty) ("." :: downs).mkString("/")
    else (ups ++ downs).mkString("/")

  // ---------------------------------------------------------------------------
  // Text helpers
  // ---------------------------------------------------------------------------

  /** join non-empty sections with a blank line between them */
  private def join(sections: String*): String =
    sections.map(_.trim).filter(_.nonEmpty).mkString(LINE_SEP + LINE_SEP)

  /** indent every line, so an embedded block keeps its shape */
  private def shift(code: String, indent: Int): String =
    val pad = "  " * indent
    code.linesIterator
      .map(line => if (line.isEmpty) line else pad + line)
      .mkString(LINE_SEP)
}
