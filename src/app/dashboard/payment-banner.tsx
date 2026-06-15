export function PaymentBanner({
  type,
  credits,
}: {
  type: "success" | "cancelled";
  credits?: number;
}) {
  if (type === "success") {
    return (
      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-green-800 font-medium">
          Płatność zakończona! Masz teraz {credits} sprawdzeń.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
      <p className="text-gray-700">Płatność anulowana.</p>
    </div>
  );
}
