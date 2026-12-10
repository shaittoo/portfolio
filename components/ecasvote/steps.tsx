import * as React from "react";
import { LAST, STEPS, type Step } from "./model";

interface Props {
  step: number;
  atEnd: boolean;
  current: Step;
  onChoose: (step: number) => void;
  onNext: () => void;
}

/** The ten steps as a row of numbered buttons, the Next button, and the words for the current step. */
export function Steps({ step, atEnd, current, onChoose, onNext }: Props) {
  return (
    <div className="ecv-controls">
      <div className="ecv-bar-row">
        <ol className="ecv-steps" aria-label="The ten steps of one vote">
          {STEPS.map((item, index) => {
            const number = index + 1;
            return (
              <li key={item.name}>
                <button
                  type="button"
                  className="ecv-step"
                  data-active={number === step ? "" : undefined}
                  data-done={number < step ? "" : undefined}
                  aria-current={number === step ? "step" : undefined}
                  aria-label={`Step ${number}: ${item.name}`}
                  title={item.name}
                  onClick={() => onChoose(number)}
                >
                  {number}
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" className="ecv-next" onClick={onNext}>
          {atEnd ? "Replay" : "Next step"}
          <span aria-hidden="true">{atEnd ? "↺" : "→"}</span>
        </button>
      </div>
      <div className="ecv-now">
        <p className="ecv-now-title">
          <span>
            Step {step} of {LAST}
          </span>
          {current.name}
        </p>
        <p className="ecv-now-note">
          {current.note}
          {current.call ? <code>{current.call}</code> : null}
        </p>
      </div>
    </div>
  );
}
