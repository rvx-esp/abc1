// 64 districts of Bangladesh + district-based delivery charge.

export const BD_DISTRICTS = [
  // Barishal
  "Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur",
  // Chattogram
  "Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla",
  "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati",
  // Dhaka
  "Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur",
  "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari",
  "Shariatpur", "Tangail",
  // Khulna
  "Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia",
  "Magura", "Meherpur", "Narail", "Satkhira",
  // Mymensingh
  "Jamalpur", "Mymensingh", "Netrokona", "Sherpur",
  // Rajshahi
  "Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna",
  "Rajshahi", "Sirajganj",
  // Rangpur
  "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari",
  "Panchagarh", "Rangpur", "Thakurgaon",
  // Sylhet
  "Habiganj", "Moulvibazar", "Sunamganj", "Sylhet",
] as const;

export type District = (typeof BD_DISTRICTS)[number];

// Districts that count as "Inside Dhaka" (60 tk). Everything else is 100 tk.
export const INSIDE_DHAKA: readonly string[] = ["Dhaka"];

export const DELIVERY_CHARGE_INSIDE_DHAKA = 60;
export const DELIVERY_CHARGE_OUTSIDE_DHAKA = 100;

export function isValidDistrict(value: string): value is District {
  return (BD_DISTRICTS as readonly string[]).includes(value);
}

export function getDeliveryCharge(district: string): number {
  return INSIDE_DHAKA.includes(district)
    ? DELIVERY_CHARGE_INSIDE_DHAKA
    : DELIVERY_CHARGE_OUTSIDE_DHAKA;
}