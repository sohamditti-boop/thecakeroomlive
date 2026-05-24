import { Truck, Palette, Users, ChefHat } from 'lucide-react';

const OurPromise = () => {
  const promises = [
    {
      icon: Truck,
      title: 'ON-TIME DELIVERY',
      description: 'Because no one likes late surprises.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Palette,
      title: '500+ DESIGNS',
      description: 'Wishes come in all shapes and sizes.',
      color: 'bg-pink-50 text-pink-600',
    },
    {
      icon: Users,
      title: '2 CR+ ORDERS',
      description: 'You can close your eyes and trust us.',
      color: 'bg-green-50 text-green-600',
    },
    {
      icon: ChefHat,
      title: 'BAKED FRESH',
      description: 'Spreading smiles, one slice at a time.',
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <section className="py-10 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Title */}
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Our Promise</h2>
          <p className="text-gray-600">There's no secret spell—only honest, hard work!</p>
        </div>

        {/* Promises Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {promises.map((promise, index) => (
            <div 
              key={index}
              className="text-center p-4 md:p-6 rounded-xl hover:shadow-lg transition-shadow"
            >
              <div className={`w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${promise.color}`}>
                <promise.icon className="w-8 h-8 md:w-10 md:h-10" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2 text-sm md:text-base">
                {promise.title}
              </h3>
              <p className="text-gray-600 text-xs md:text-sm">
                {promise.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurPromise;
