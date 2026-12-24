export default function SakuraBackground({
  variant = "light",
}: {
  variant?: "hero" | "light";
}) {
  return (
    <div
      className={`sakura-background sakura-${variant}`}
      aria-hidden="true"
    >
      <div className="sakura-wave-field">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="sakura-petals">
        <span className="sakura-petal petal-one" />
        <span className="sakura-petal petal-two" />
        <span className="sakura-petal petal-three" />

        {variant === "hero" && (
          <span className="sakura-petal petal-four" />
        )}
      </div>
    </div>
  );
}