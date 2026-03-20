type DividerProps = {
  label?: string;
};

export function Divider({ label = "ou" }: DividerProps) {
  return <div className="divider">{label}</div>;
}
