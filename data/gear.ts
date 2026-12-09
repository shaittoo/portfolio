// The Gear page (/gear). Photos live in public/gear/.
// Keep each note to one short line about how you use the item.

export type GearItem = {
  name: string;
  note: string;
  /** Path under /public. Leave out to show an icon instead. */
  image?: string;
};

export const gearIntro = "The hardware I use to build, create, and stay productive.";

export const gear: GearItem[] = [
  { name: "MacBook Air M5", note: "My main machine for code, design, and everything in between.", image: "/gear/macbookair.jpeg" },
  { name: "Logitech Pebble M350", note: "Quiet, slim, and green, like this site.", image: "/gear/logitechmouse.jpeg" },
  { name: "Logitech G435", note: "Wireless headset for long focus sessions, calls, and games.", image: "/gear/headset.jpeg" },
  { name: "iPhone 13", note: "Daily phone, and how I check my sites on a real screen.", image: "/gear/iphone13.jpeg" },
  { name: "Apple EarPods", note: "The wired backup that never needs charging.", image: "/gear/wired.jpeg" },
];
