export const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
});

export const formatPrice = (value: string) => {
	const digits = value.replace(/\D/g, "");

	if (!digits) return "";

	return currencyFormatter.format(Number(digits));
}