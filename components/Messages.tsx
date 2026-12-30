import { Words } from "./Words";

/** The sun comes up as this section scrolls, and the morning's messages arrive with it. */
export function Messages() {
  return (
    <section className="morning" id="morning" data-scroll="pin" aria-labelledby="morning-title">
      <div className="pin">
        <div className="sunrise" data-p aria-hidden="true">
          <i className="sun" />
          <i className="edge" />
        </div>
        <div className="morning-copy" data-p>
          <h2 id="morning-title" data-reveal>
            <Words>One message with your chai.</Words>
          </h2>
          <p>
            Each morning's deposit and each month's settlement comes to you on WhatsApp. If a
            deposit fails or your payouts pause, we message you about that too.
          </p>
        </div>
        <div className="chat" data-p role="group" aria-label="Example WhatsApp messages from Tick">
          <div className="bubble" data-p>
            <p>November settled. ₹14,400 held amount returned to your bank.</p>
            <small>Yesterday</small>
          </div>
          <div className="bubble" data-p>
            <strong>₹8,640</strong>
            <p>Deposited to your bank account ending 4417, for earnings on 22 Dec.</p>
            <p>This month: ₹1,90,080 paid, ₹10,560 held.</p>
            <small>8:02 AM</small>
          </div>
        </div>
      </div>
    </section>
  );
}
