import Badge from "./ui/Badge";

const STATUS_VARIANTS = {
  active: "success",
  inactive: "warning",
  graduated: "brand",
};

export default function StatusBadge({ status }) {
  return (
    <Badge
      variant={STATUS_VARIANTS[status] || "default"}
      dot
      className="capitalize"
    >
      {status}
    </Badge>
  );
}
