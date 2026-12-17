export type AlbumKey = "living" | "bedrooms" | "curtains" | "outdoor" | "showroom";
export const albums: { id: AlbumKey; images: string[] }[] = [
  { id: "curtains", images: ["/images/cur-1.jpg", "/images/cur-2.jpg", "/images/cur-3.jpg", "/images/hero.jpg"] },
  { id: "living", images: ["/images/sofa-in-1.jpg", "/images/sofa-in-2.jpg", "/images/sofa-in-3.jpg", "/images/cov-3.jpg"] },
  { id: "bedrooms", images: ["/images/bed-1.jpg", "/images/bed-2.jpg", "/images/bed-3.jpg"] },
  { id: "outdoor", images: ["/images/sofa-out-1.jpg", "/images/sofa-out-2.jpg", "/images/sofa-out-3.jpg", "/images/cush-1.jpg", "/images/cush-3.jpg"] },
  { id: "showroom", images: ["/images/shop.jpg", "/images/cov-1.jpg", "/images/cov-2.jpg"] },
];
