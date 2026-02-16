import ImageSlider from "./ImageSlider";

export default function CarouselSection({
  carouselInitial,
}: {
  carouselInitial: any;
}) {
  const images = carouselInitial;

  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-sm">
        <p className="text-gray-500">No images to display</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ImageSlider images={images} />
    </div>
  );
}
