import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center bg-gray-100">
      <h1 className="text-4xl font-bold mb-4">Welcome to AR Furniture</h1>
      <p className="text-lg text-gray-700 mb-6">
        Explore and visualize furniture in your space using Augmented Reality.
      </p>
      <Link
        to="/catalog"
        className="bg-blue-600 text-white px-6 py-3 rounded-lg text-lg hover:bg-blue-700"
      >
        View Catalog
      </Link>
    </div>
  );
};

export default Home;
