// timer => settimeout setinterval
// poll => i/o callbacks
// check => setImmediate
// close => socket.close


// Inside an I/O callback, execution happens in the Poll phase.

// The next phase is Check (setImmediate), 
// whereas setTimeout(0) waits for the next eligible Timers phase. Hence, setImmediate() runs first.