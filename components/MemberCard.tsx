import { Art, type ArtName } from "./Art";
import { Logo, TICK_PATH } from "./Logo";

interface Props {
  name: string;
  channel: string;
  note: string;
  /** The channel's artwork. Without it the card shows an empty frame. */
  art?: ArtName;
  /** The seal is only traced until the agreement is signed. */
  ticked?: boolean;
}

export function MemberCard({ name, channel, note, art, ticked = false }: Props) {
  return (
    <section className="member" data-ticked={ticked} aria-label="Membership card">
      <div className="member-art">
        {art ? (
          <Art name={art} plain />
        ) : (
          <svg className="member-empty" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3 13 8 5 13Z" />
          </svg>
        )}
      </div>
      <svg className="member-seal" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="47" />
        <path d={TICK_PATH} />
      </svg>
      <div className="member-words">
        <p className="member-name">{name}</p>
        <p>
          {channel}
          <br />
          {note}
        </p>
        <Logo />
      </div>
    </section>
  );
}
