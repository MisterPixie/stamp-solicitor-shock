"use client";

type Props = {
  shareUrl: string;
  linkCopied: boolean;
  onCopyLink: () => void;
};

export function ShareControls({ shareUrl, linkCopied, onCopyLink }: Props) {
  return (
    <div className="share-bar">
      <p className="share-copy">
        Shareable link encodes your inputs in the URL — no account, no server
        save.
      </p>
      <div className="share-row">
        <input
          className="share-url"
          type="text"
          readOnly
          value={shareUrl}
          aria-label="Shareable calculator link"
          onFocus={(e) => e.target.select()}
        />
        <button type="button" className="btn primary" onClick={onCopyLink}>
          {linkCopied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
