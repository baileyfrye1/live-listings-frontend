import { SquarePen } from "lucide-react";

type EditButtonProps = {
  isEditing: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}


const EditButton = ({isEditing, onClick: clickHandler}: EditButtonProps) => {
  return (
    <button
      type="button"
      className="absolute top-3 right-3 rounded-full p-2 border border-neutral-200 bg-white/90 text-neutral-700 shadow-sm cursor-pointer hover:opacity-80 transition-opacity"
      aria-pressed={isEditing}
      aria-label="Edit listing"
      onClick={clickHandler}
    >
      <SquarePen />
    </button>
  );
};

export default EditButton;
