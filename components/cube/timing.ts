// Loader times in milliseconds, counted from the moment the cover appears.
export const TIMES = {
  /** The bar may not be full before this. */
  min: 1800,
  /** From here a file that is still missing does not count any more. */
  giveUp: 2250,
  /** The bar is full here, whatever happens. */
  full: 2500,
  hold: 450,
  fade: 600,
  flight: 1000,
  /** With less time than this left, the cube fades with the cover and does not fly. */
  shortFlight: 700,
  /** Kept free at the end for slow frames, so the flight always lands before `end`. */
  spare: 200,
  /** Everything is gone, also when a script fails. A little under the 4s limit, because timers can be late. */
  end: 3950,
  /** Phones and touch: the fade starts here and ends at `lightEnd`. CSS runs it, see cube.css. */
  lightFade: 350,
  lightEnd: 600,
};

/** Name of the performance mark that the first script sets. */
export const START_MARK = "intro-start";
