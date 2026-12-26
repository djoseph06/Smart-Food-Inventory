import { ChevronRight, PenLine, ScanLine, Utensils } from "lucide-react";

export function AddFood({
  onBarcode,
  onManual,
}: {
  onBarcode: () => void;
  onManual: (leftovers: boolean) => void;
}) {
  const options = [
    {
      title: "Scan barcode",
      description: "Scan a packaged product.",
      icon: ScanLine,
      action: onBarcode,
    },
    {
      title: "Manual entry",
      description: "Add fresh or unpackaged food.",
      icon: PenLine,
      action: () => onManual(false),
    },
    {
      title: "Add leftovers",
      description: "Save a meal for another day.",
      icon: Utensils,
      action: () => onManual(true),
    },
  ];
  return (
    <>
      <p className="subtle">What would you like to add?</p>
      {options.map(({ title, description, icon: Icon, action }) => (
        <button className="option" key={title} onClick={action}>
          <span className="option-icon">
            <Icon />
          </span>
          <span>
            <b>{title}</b>
            <small>{description}</small>
          </span>
          <ChevronRight size={20} />
        </button>
      ))}
      <p className="caption">
        Just the essentials. You can update quantities and details at any time.
      </p>
    </>
  );
}
