import { setConsoleFunction } from "three";

// React Three Fiber 9 still creates a THREE.Clock for every canvas, so three
// warns that Clock is deprecated on each visit. Nothing here uses it, and only
// a new fiber release can stop it, so drop that one message and pass on the
// rest. Remove this file once fiber no longer uses Clock.
type Trace = { isStackTrace?: boolean; getError?: (message: string) => Error };

setConsoleFunction((type, message, ...params) => {
  if (type === "warn" && message.startsWith("THREE.Clock: This module has been deprecated")) return;
  const trace = params[0] as Trace | undefined;
  if (trace?.isStackTrace && trace.getError) console[type](trace.getError(message));
  else console[type](message, ...params);
});
