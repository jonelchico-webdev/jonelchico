"use client";

import { useEffect, useRef, useState } from "react";
import { type Sealed, createKey, seal, tamper, toHex, unseal } from "../../lib/seal";
import { useNearViewport } from "../../lib/use-near-viewport";

const SAMPLE = "Sore throat for two days. No fever. Review in one week.";

type Stored = { sealed: Sealed; readBack: string | null };

/** Field-level encryption, live: what someone types, and what a database would hold. */
export function SealedNote() {
  const root = useRef<HTMLDivElement>(null);
  const near = useNearViewport(root);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [note, setNote] = useState(SAMPLE);
  const [tampered, setTampered] = useState<number | null>(null);
  const [stored, setStored] = useState<Stored | null>(null);

  useEffect(() => {
    if (!near) return;
    // WebCrypto only exists on https and localhost.
    if (!globalThis.crypto?.subtle) setUnavailable(true);
    else createKey().then(setKey);
  }, [near]);

  // Each edit seals the note afresh, with a new nonce, as saving a record would.
  useEffect(() => {
    if (!key) return;
    let stale = false;
    seal(key, note).then((sealed) => {
      if (stale) return;
      setTampered(null);
      setStored({ sealed, readBack: note });
    });
    return () => {
      stale = true;
    };
  }, [key, note]);

  const toggleTamper = async () => {
    if (!key || !stored) return;
    // Change a byte in the middle, or change it back.
    const index = tampered ?? Math.floor(stored.sealed.data.length / 2);
    const sealed = tamper(stored.sealed, index);
    const readBack = await unseal(key, sealed).catch(() => null);
    setStored({ sealed, readBack });
    setTampered(tampered === null ? index : null);
  };

  return (
    <div ref={root} className="panel grid lg:grid-cols-2 noscript:hidden">
      <div className="flex flex-col p-4 sm:p-6">
        <label htmlFor="note" className="heading">
          Type a clinical note
        </label>
        <textarea
          id="note"
          value={note}
          maxLength={140}
          rows={3}
          spellCheck={false}
          onChange={(event) => setNote(event.target.value)}
          className="field mt-4 w-full flex-1 resize-none text-lg"
        />
        <div className="mt-4">
          {/* Only the verdict is announced. The note under it would be read out again on every key press. */}
          <p role="status" className="font-[640]">
            {stored?.readBack === null ? "Refused" : "Read back with the key"}
          </p>
          <p className="mt-1 min-h-[4.8em] break-words text-soft sm:min-h-[3.2em]">
            {stored?.readBack === null
              ? "One byte changed, so the tag no longer matches. The whole note is rejected rather than misread."
              : (stored?.readBack ?? (unavailable ? "This browser needs a secure (https) connection to encrypt." : ""))}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-small mt-4 self-start"
          onClick={toggleTamper}
          disabled={!stored || stored.sealed.data.length === 0}
        >
          {tampered === null ? "Change one stored byte" : "Change it back"}
        </button>
      </div>

      <div className="flex flex-col border-track p-4 max-lg:border-t sm:p-6 lg:border-l">
        <h4 className="heading">What the database keeps</h4>
        <dl className="mt-4 grid gap-4">
          <Bytes label="Nonce, new for every save" bytes={stored?.sealed.nonce} />
          <Bytes label="Note, encrypted" bytes={stored?.sealed.data} marked={tampered} reserve="min-h-[7.5rem] sm:min-h-[4.5rem]" />
          <Bytes label="Tag, which proves nothing changed" bytes={stored?.sealed.tag} />
        </dl>
        <p className="mt-auto pt-5 text-[0.9375rem] text-soft">
          This is real AES-256-GCM, running in your browser with a key made for this visit. It shows the
          technique. It isn’t KonsulTech’s own code, and nothing you type leaves the page.
        </p>
      </div>
    </div>
  );
}

/** `reserve` holds the space the bytes will take, so nothing moves when they appear. */
type BytesProps = { label: string; bytes?: Uint8Array; marked?: number | null; reserve?: string };

function Bytes({ label, bytes, marked = null, reserve = "min-h-6" }: BytesProps) {
  return (
    <div>
      <dt className="text-[0.9375rem] text-soft">{label}</dt>
      <dd className={`mt-1 font-bytes text-sm leading-6 ${reserve}`}>
        {bytes &&
          [...bytes].map((byte, i) => (
            <span key={i}>
              {i === marked ? <mark className="rounded-[2px] bg-ink px-0.5 text-ground forced-color-adjust-none">{toHex(byte)}</mark> : toHex(byte)}{" "}
            </span>
          ))}
      </dd>
    </div>
  );
}
