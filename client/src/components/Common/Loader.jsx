const Loader = ({ text = 'Loading...' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-3 border-4 border-purple-100 rounded-full"></div>
          <div className="absolute inset-3 border-4 border-secondary border-t-transparent rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '0.8s'}}></div>
        </div>
        <p className="text-xl font-semibold text-gray-700">{text}</p>
        <p className="text-gray-400 mt-1">Please wait...</p>
      </div>
    </div>
  );
};

export default Loader;
