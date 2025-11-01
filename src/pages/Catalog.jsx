import { Link } from "react-router-dom";
import furnitureData from "../data/furnitureData";

const Catalog = () => {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6 text-center">Furniture Catalog</h2>

      <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-8">
        {furnitureData.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition p-4"
          >
            <img
              src={item.image}
              alt={item.name}
              className="rounded-lg mb-4 w-full h-48 object-cover"
            />
            <h3 className="text-xl font-semibold">{item.name}</h3>
            <p className="text-gray-600 text-sm mt-2 mb-4">{item.description}</p>

            <Link
              to={`/ar-view?model=${encodeURIComponent(item.modelPath)}`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              View in AR
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Catalog;
