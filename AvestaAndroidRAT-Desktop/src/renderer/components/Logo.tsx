import logoUrl from "../assets/logo.png";

export default function Logo({
  size = 36,
  rounded = 10,
}: {
  size?: number;
  rounded?: number;
}) {
  return (
    <img
      src={logoUrl}
      alt="Avesta Android RAT"
      style={{
        width: size,
        height: size,
        borderRadius: rounded,
        objectFit: "cover",
        flexShrink: 0,
      }}
    />
  );
}
