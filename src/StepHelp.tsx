import { useEffect, useId, useRef, useState } from "react";

const help = {
  bulk: {
    label: "Bulk fermentation help",
    title: "Where should I leave my dough?",
    content: (
      <>
        <ul>
          <li>
            <strong>Location:</strong> On the kitchen counter at room
            temperature, NOT in the fridge.
          </li>
          <li>
            <strong>Ideal temperature:</strong> Around 72–78°F (22–26°C).
          </li>
          <li>
            <strong>Time:</strong> Approximately 4 hours, but check the dough
            regularly.
          </li>
          <li>
            <strong>How to know it’s ready:</strong>
            <ul>
              <li>Dough has visibly risen, roughly 30–50%.</li>
              <li>Looks airy and has bubbles.</li>
              <li>Jiggles gently when you shake the bowl.</li>
              <li>Begins pulling away from the sides of the bowl.</li>
            </ul>
          </li>
        </ul>
        <p>
          <strong>Important:</strong> Don’t wait for it to double. If it’s ready
          before 4 hours, move to shaping.
        </p>
        <p>
          <strong>Next:</strong> Shape the dough, then refrigerate it overnight.
        </p>
      </>
    ),
  },
  shape: {
    label: "Shaping help",
    title: "How do I shape my dough?",
    content: (
      <>
        <ol>
          <li>
            <strong>Stretch:</strong> Lightly flour the counter. Gently stretch
            the dough into a rectangle without pressing out all the air.
          </li>
          <li>
            <strong>Fold:</strong> Fold the left third into the middle, then the
            right third over it, like folding a letter.
          </li>
          <li>
            <strong>Roll:</strong> Roll the folded dough into a ball, tucking
            loose ends underneath.
          </li>
          <li>
            <strong>Tighten:</strong> Gently drag the ball toward yourself a few
            inches, rotate it, and repeat around 4–6 times until the surface
            looks smooth and tight. Stop if the dough starts tearing.
          </li>
          <li>
            <strong>Basket:</strong> Place the dough smooth side DOWN and seam
            side UP in a floured proofing basket or towel-lined bowl.
          </li>
        </ol>
        <p>
          <strong>Important:</strong> Do not knead the dough at this stage.
          You’re only shaping it and tightening the surface.
        </p>
        <p>
          <strong>Next:</strong> Cover and place it in the refrigerator at
          approximately 37–41°F (3–5°C) for 8–12 hours.
        </p>
        <a
          href="https://www.youtube.com/watch?v=BzrFfUvRlTU&t=1190s"
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch shaping demonstration (opens in a new tab)
        </a>
      </>
    ),
  },
};

/** Native popovers provide top-layer rendering, outside dismissal and Escape. */
export default function StepHelp({ stepId }: { stepId: string }) {
  const info = help[stepId as keyof typeof help];
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pinned = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [open, setOpen] = useState(false);
  const cancelClose = () => clearTimeout(closeTimer.current);
  useEffect(() => {
    const dismissOnResize = () => {
      clearTimeout(closeTimer.current);
      panel.current?.hidePopover();
      pinned.current = false;
    };
    window.addEventListener("resize", dismissOnResize);
    return () => {
      clearTimeout(closeTimer.current);
      window.removeEventListener("resize", dismissOnResize);
    };
  }, []);
  if (!info) return null;
  const show = () => {
    cancelClose();
    const el = panel.current!;
    const box = trigger.current!.getBoundingClientRect();
    // Width/height are bounded in CSS; clamp the anchor to the visible screen.
    el.style.left = `${Math.max(12, Math.min(box.right + 8 + 420 <= window.innerWidth - 12 ? box.right + 8 : box.left - 428, window.innerWidth - 432))}px`;
    el.style.top = `${Math.max(12, Math.min(box.bottom + 8, window.innerHeight - Math.min(560, window.innerHeight - 24) - 12))}px`;
    if (window.innerWidth <= 760) {
      const below = window.innerHeight - box.bottom - 20;
      const above = box.top - 20;
      const placeBelow = below >= above;
      el.style.left = "12px";
      el.style.top = placeBelow ? `${box.bottom + 8}px` : "12px";
      el.style.maxHeight = `${Math.max(80, placeBelow ? below : above)}px`;
    } else el.style.removeProperty("max-height");
    el.showPopover();
  };
  const close = () => {
    cancelClose();
    panel.current?.hidePopover();
    pinned.current = false;
  };
  return (
    <span
      className="step-help"
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(hover: hover)").matches
        )
          show();
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(hover: hover)").matches &&
          !pinned.current
        )
          closeTimer.current = setTimeout(close, 180);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="step-help-trigger"
        popoverTarget={id}
        aria-label={info.label}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.preventDefault();
          if (panel.current?.matches(":popover-open") && pinned.current)
            close();
          else {
            pinned.current = true;
            show();
            panel.current?.focus();
          }
        }}
      >
        <span aria-hidden="true">?</span>
      </button>
      <div
        ref={panel}
        id={id}
        className="step-help-panel"
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
        onToggle={(event) => {
          const isOpen = event.newState === "open";
          setOpen(isOpen);
          if (!isOpen) pinned.current = false;
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            close();
            trigger.current?.focus();
          }
        }}
      >
        <div className="step-help-heading">
          <h4 id={`${id}-title`}>{info.title}</h4>
          <button
            type="button"
            aria-label="Close step help"
            onClick={() => {
              close();
              trigger.current?.focus();
            }}
          >
            ×
          </button>
        </div>
        {info.content}
      </div>
    </span>
  );
}
