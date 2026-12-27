import { format } from "date-fns";
import { de } from "date-fns/locale/de";

/** Date and time of a match; drawn as table, racket or score counter by the design. */
const MatchBoard = ({ time, isHomeGame }: { time: Date; isHomeGame: boolean }) => {
  const date = new Date(time);
  return (
    <time
      className="match-board"
      dateTime={date.toISOString()}
      data-home={isHomeGame}
      aria-label={format(date, "EEEE, d. MMMM yyyy, HH:mm 'Uhr'", { locale: de })}
    >
      <span className="mb-weekday">{format(date, "EEEEEE", { locale: de })}</span>
      <span className="mb-date">
        <span className="mb-digits">{format(date, "dd")}</span>
        <span className="mb-dot">.</span>
        <span className="mb-digits">{format(date, "MM")}</span>
        <span className="mb-dot">.</span>
      </span>
      <span className="mb-time">
        <span className="mb-digits">{format(date, "HH")}</span>
        <span className="mb-colon">:</span>
        <span className="mb-digits">{format(date, "mm")}</span>
      </span>
    </time>
  );
};

export default MatchBoard;
