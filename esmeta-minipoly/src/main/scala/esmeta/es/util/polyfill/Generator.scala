package esmeta.es.util.polyfill

import esmeta.error.NotSupported
import esmeta.es.util.polyfill.completion.CompletionPath
import esmeta.es.util.polyfill.access.AccessLowering
import esmeta.es.util.polyfill.dsl.*
import esmeta.lang.*
import esmeta.lang.util.UnitWalker as LangUnitWalker
import esmeta.spec.*

import scala.annotation.tailrec
import scala.collection.mutable

object Generator {
  def apply(
    spec: Spec,
    dslDir: Option[String],
    skipUnsupported: Boolean = false,
  ): List[Polyfill] =
    new Generator(spec, dslDir, skipUnsupported).result
}

class Generator(
  spec: Spec,
  dslDir: Option[String],
  skipUnsupported: Boolean = false,
  noStateMachine: Boolean = false,
) {

  private val translator = Translator(spec)
  private val suspension = Suspension(spec)
  translator.noStateMachine = noStateMachine
  private val skippedBuffer = mutable.ListBuffer[(Head, String)]()

  /** targets after the DSL rules */
  lazy val optimizedTargets: List[Algorithm] =
    optPaths.foldLeft(targets) { (x, optim) => optim(x) }

  lazy val result: List[Polyfill] =
    val erased = CompletionPath(optimizedTargets, AccessLowering(spec))
    translator.suspending = StateMachine.suspending(erased)
    translator.pauses = suspension.primitives.keySet & erased.map(_.name).toSet
    translator.throwingPauses = optimizedTargets
      .filter(algo => translator.pauses(algo.name))
      .filter(algo => PauseOperation.throws(algo.body))
      .map(_.name)
      .toSet
    erased.flatMap { algo =>
      try Some(translator.compile(algo))
      catch
        case e: NotSupported =>
          if (!skipUnsupported) throw NotSupported(e.reasonPath :+ algo.name)
          skippedBuffer += algo.head -> e.reasonPath.mkString("/")
          None
    }

  /** algorithms dropped by `skipUnsupported`, with the reason for each */
  lazy val skipped: Map[Head, String] = { result; skippedBuffer.toMap }

  /** how many times each DSL rule fired (filled while computing `result`) */
  val stats: TransformStats = TransformStats()

  val optPaths: List[TransformPath] =
    List(ShorthandInlinePath(spec)) ++ dslDir.map(DSLPath(_, stats)) :+
    suspension :+ PauseArguments :+ PauseOperation(suspension)

  lazy val targets: List[Algorithm] = Targets(spec)
}

object Targets {

  val targetPatterns = List(
    // https://tc39.es/ecma262/#sec-properties-of-the-string-prototype-object
    """INTRINSICS\.(get:|set:)?String\..*""",
    // https://tc39.es/ecma262/#sec-properties-of-the-array-prototype-object
    """INTRINSICS\.(get:|set:)?Array\..*""",
    // https://tc39.es/ecma262/#sec-map-objects
    """INTRINSICS\.(get:|set:)?Map.*""",
    // https://tc39.es/ecma262/#sec-set-objects
    """INTRINSICS\.(get:|set:)?Set.*""",
    // https://tc39.es/ecma262/#sec-iterator-objects
    """INTRINSICS\.(get:|set:)?Iterator.*""",
    // one generator-based built-in, lowered to a state machine, and the
    // helper prototype methods that drive it
    // """INTRINSICS\.Iterator\.concat""",
    """INTRINSICS\.IteratorHelperPrototype\..*""",
    """INTRINSICS\.WrapForValidIteratorPrototype\..*""",
    // https://tc39.es/ecma262/#sec-array-iterator-objects
    """INTRINSICS\.ArrayIteratorPrototype\..*""",
    // https://tc39.es/ecma262/#sec-string-iterator-objects
    """INTRINSICS\.StringIteratorPrototype\..*""",
    // https://tc39.es/ecma262/#sec-async-from-sync-iterator-objects
    """INTRINSICS\.AsyncFromSyncIteratorPrototype\..*""",
    // https://tc39.es/ecma262/#sec-promise-objects
    """INTRINSICS\.(get:|set:)?Promise.*""",
    """INTRINSICS\.(get:|set:)?WeakMap.*""",
    """INTRINSICS\.(get:|set:)?WeakSet.*""",
  )

  val ignoreTargets = List(
    // ES1
    "INTRINSICS.String.fromCharCode",
    // ES3
    "INTRINSICS.String.prototype.charAt",
    "INTRINSICS.String.prototype.charCodeAt",
    "INTRINSICS.String.prototype.concat",
    "INTRINSICS.String.prototype.indexOf",
    "INTRINSICS.String.prototype.lastIndexOf",
    "INTRINSICS.String.prototype.localeCompare",
    "INTRINSICS.String.prototype.match",
    "INTRINSICS.String.prototype.replace",
    "INTRINSICS.String.prototype.search",
    "INTRINSICS.String.prototype.slice",
    "INTRINSICS.String.prototype.split",
    "INTRINSICS.String.prototype.substring",
    "INTRINSICS.String.prototype.toLocaleLowerCase",
    "INTRINSICS.String.prototype.toLocaleUpperCase",
    "INTRINSICS.String.prototype.toLowerCase",
    "INTRINSICS.String.prototype.toString",
    "INTRINSICS.String.prototype.toUpperCase",
    "INTRINSICS.String.prototype.valueOf",
    // YET
    "INTRINSICS.String.prototype.matchAll",
    "INTRINSICS.String.prototype.normalize",
    "INTRINSICS.String.prototype.repeat",

    // ES3
    "INTRINSICS.Array.prototype.concat",
    "INTRINSICS.Array.prototype.join",
    "INTRINSICS.Array.prototype.pop",
    "INTRINSICS.Array.prototype.push",
    "INTRINSICS.Array.prototype.reverse",
    "INTRINSICS.Array.prototype.shift",
    "INTRINSICS.Array.prototype.slice",
    "INTRINSICS.Array.prototype.sort",
    "INTRINSICS.Array.prototype.splice",
    "INTRINSICS.Array.prototype.toLocaleString",
    "INTRINSICS.Array.prototype.toString",
    "INTRINSICS.Array.prototype.unshift",

    // Yet AOs
    "ArrayCreate",
    "ArraySpeciesCreate",
    // checks for a return completion, which completion erasure cannot express
    "AsyncGeneratorUnwrapYieldResumption",
    "CreateBuiltinFunction",
    "GetFunctionRealm",
    "GetPrototypeFromConstructor",
    "RegExpInitialize",
    "StringToNumber",
    "StringToBigInt",

  )

  def apply(spec: Spec): List[Algorithm] = {
    val initialTargets = spec.algorithms
      .filter(algo =>
        targetPatterns.exists(algo.name.matches) ||
        Context.ENTRY.contains(algo.name),
      )
      .toSet

    // Build maximum set based on worklist algorithm
    // a hand-written operation is not translated, so the walk does not enter it
    val result = expand(initialTargets, initialTargets) {
      _.filter(algo => !Packager.blacklist.contains(algo.name))
        .flatMap(getAOCallees(spec, _))
    }

    // hand-written ones replace the generated code, so they are not translated
    result
      .filter(algo => !ignoreTargets.contains(algo.name))
      .filter(algo => !Packager.blacklist.contains(algo.name))
      .toList
      .sortWith(_.name < _.name)
  }

  @tailrec private def expand[T](acc: Set[T], curr: Set[T])(
    f: Set[T] => Set[T],
  ): Set[T] = {
    if (curr.isEmpty) acc
    else
      val next = f(curr) -- acc
      expand(acc ++ next, next)(f)
  }

  private def getAOCallees(spec: Spec, algo: Algorithm): Set[Algorithm] = {
    val result = mutable.Set[Algorithm]()
    new LangUnitWalker {
      override def walk(expr: Expression): Unit = expr match
        case InvokeAbstractOperationExpression(name, args, _) =>
          result ++= spec.fnameMap.get(name)
          walkList(args, walk)
        case XRefExpression(
              XRefExpressionOperator.Algo | XRefExpressionOperator.Definition |
              XRefExpressionOperator.InternalMethod,
              id,
            ) =>
          val targetAlgo = spec.getAlgoById(id)
          // Elem is reference; It is deinitialized at the erasure stage
          val capturedAlgo = targetAlgo.copy()
          result += capturedAlgo
        case _ => super.walk(expr)
    }.walk(algo.body)
    result.toSet
  }
}
