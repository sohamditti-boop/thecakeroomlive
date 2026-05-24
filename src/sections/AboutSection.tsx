import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Award,
  Shield,
  Clock,
  Leaf,
  Gift,
  PartyPopper,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// We no longer need AboutSectionProps since we don't use onSubscribe

const AboutSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Celebration Planner State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [occasion, setOccasion] = useState("");
  const [date, setDate] = useState("");
  const [reminder, setReminder] = useState("");

  const handleSetReminder = (location: "barbil" | "bhubaneswar") => {
    if (!name || !phone || !occasion || !date || !reminder) {
      alert("Please fill all details to set your reminder!");
      return;
    }

    const locationName = location === "barbil" ? "barbil" : "bbsr";
    const message = `Hii the cakeroom ${locationName} 🎂\n\nI want to set a *Cake Reminder* for my upcoming celebration to grab my FREE gift! 🎁\n\n*Name:* ${name}\n*Phone:* ${phone}\n*Occasion:* ${occasion}\n*Date:* ${date}\n*Remind Me:* ${reminder} days before\n\nPlease confirm my reminder! 🎉`;

    const phoneNumber = location === "barbil" ? "919078741321" : "917873078137";
    const waloop = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.location.href = waloop;
  };

  const features = [
    {
      icon: Award,
      title: "Fssai certified",
    },
    {
      icon: Shield,
      title: "100 percent hygienic",
    },
    {
      icon: Clock,
      title: "Same day delivery",
      description: "accepting orders till 7:30 pm",
    },
    {
      icon: Leaf,
      title: "Veg only",
    },
  ];

  return (
    <section className="py-10 md:py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4">
        {/* About Text */}
        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
            The Cake Room - Your Trusted FSSAI Certified Online Bakery for Every
            Celebration
          </h1>

          <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6 font-medium">
            The Cake Room is a premium cake shop in Barbil and Bhubaneswar known for fresh birthday cakes, custom designer cakes and same-day cake delivery in Barbil and Bhubaneswar. We make every celebration special with delicious and beautifully crafted cakes.
          </p>

          <div
            className={`relative overflow-hidden transition-all duration-300 ${isExpanded ? "max-h-full" : "max-h-24"}`}
          >
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 mt-4">
              Best Cake Shop in Barbil & Bhubaneswar
            </h2>
            <p className="text-gray-600 text-sm md:text-base leading-relaxed">
              When looking for the best cake shop in Barbil and Bhubaneswar, we
              offer unparalleled quality and freshness. We specialize in freshly
              baked cakes prepared daily, ensuring the highest standards of
              taste and hygiene. Enjoy same-day cake delivery in Barbil and
              Bhubaneswar for all your last-minute celebrations, and explore our
              wide range of custom cakes tailored to your unique themes. Serving
              Barbil & Bhubaneswar with love, sweetness, and creativity.
            </p>

            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 mt-6">
              Online Cake Delivery in Barbil & Bhubaneswar
            </h2>
            <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-2">
              Our seamless online cake delivery in Barbil and Bhubaneswar makes
              gifting easy and convenient. Cakeroom Live is a creative cake
              gallery dedicated to showcasing beautifully designed cakes for
              every special moment in life. From elegant wedding cakes in
              Bhubaneswar to charming engagement cakes in Barbil and vibrant
              birthday cakes across both cities, every creation reflects
              passion, artistry, and attention to detail.
            </p>
            <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-4">
              We believe a cake is more than just dessert — it’s the centerpiece
              of your celebration and a sweet memory in the making. At The Cake
              Room, you can explore a wide range of trending and classic
              designs, get inspired by unique themes, and bring your dream cake
              vision to life. Whether it’s a grand event in Bhubaneswar or an
              intimate gathering in Barbil, we’re here to make every occasion
              extra special with stunning, handcrafted creations.
            </p>

            {!isExpanded && (
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
            )}
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-[#FF4081] font-semibold text-sm flex items-center gap-1 mx-auto hover:underline"
          >
            {isExpanded ? (
              <>
                Read Less <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                Read More <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {features.map((feature, index) => (
            <div key={index} className="text-center p-4">
              <feature.icon className="w-10 h-10 mx-auto mb-3 text-[#FF4081]" />
              <h3 className="font-semibold text-gray-800 text-sm mb-1">
                {feature.title}
              </h3>
              {feature.description && (
                <p className="text-gray-600 text-xs">{feature.description}</p>
              )}
            </div>
          ))}
        </div>

        {/* Celebration Planner - Cake Reminder */}
        <div className="bg-pink-50 rounded-3xl p-6 md:p-8 shadow-sm relative border border-pink-100 mt-12 overflow-hidden">
          {/* Confetti Decoration */}
          <div className="absolute top-0 right-0 p-4 opacity-30 pointer-events-none text-pink-400">
            <PartyPopper className="w-24 h-24" />
          </div>
          <div className="absolute bottom-0 left-0 p-4 opacity-30 pointer-events-none text-pink-400">
            <PartyPopper className="w-20 h-20 transform scale-x-[-1]" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="flex-1 text-center md:text-left">
              <div className="flex justify-center md:justify-start items-center gap-2 mb-3">
                <Gift className="w-7 h-7 text-[#FF4081]" />
                <h3 className="text-2xl md:text-3xl font-bold text-[#FF4081] tracking-tight">
                  Never Miss a Cake Moment
                </h3>
              </div>
              <p className="text-gray-800 font-semibold text-lg mb-2">
                🎉 Book Your Cake in Advance & Get a FREE Gift!
              </p>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                Add your upcoming birthday, anniversary or special date. We'll
                remind you before the day so you can book your cake stress-free
                — and enjoy a{" "}
                <span className="font-semibold text-[#FF4081]">
                  FREE surprise gift 🎁
                </span>
              </p>
            </div>

            <div className="w-full md:w-auto bg-white p-5 rounded-2xl shadow-sm border border-pink-100 flex-none relative">
              <div className="space-y-4 max-w-sm mx-auto">
                <Input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-gray-50/50"
                />
                <Input
                  type="tel"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-gray-50/50"
                />
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-gray-50/50 px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="" disabled>
                    Select Occasion
                  </option>
                  <option value="Birthday">Birthday</option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Baby Shower">Baby Shower</option>
                  <option value="Custom">Custom</option>
                </select>
                <div className="flex gap-3">
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="flex-1 bg-gray-50/50"
                  />
                  <select
                    value={reminder}
                    onChange={(e) => setReminder(e.target.value)}
                    className="flex-1 flex h-10 rounded-md border border-input bg-gray-50/50 px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="" disabled>
                      Reminder Before
                    </option>
                    <option value="7">7 Days Before</option>
                    <option value="3">3 Days Before</option>
                    <option value="1">1 Day Before</option>
                  </select>
                </div>
                <div className="pt-2">
                  <p className="text-sm text-center text-gray-600 mb-2 font-medium">
                    Select your location to set reminder:
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleSetReminder("barbil")}
                      className="flex-1 bg-gradient-to-r from-[#FF4081] to-[#F50057] hover:opacity-90 transition-opacity text-white font-medium py-6 rounded-xl shadow-md flex gap-2 items-center text-sm md:text-base px-2"
                    >
                      🔥 Barbil
                    </Button>
                    <Button
                      onClick={() => handleSetReminder("bhubaneswar")}
                      className="flex-1 bg-gradient-to-r from-[#FF4081] to-[#F50057] hover:opacity-90 transition-opacity text-white font-medium py-6 rounded-xl shadow-md flex gap-2 items-center text-sm md:text-base px-2"
                    >
                      🔥 Bhubaneswar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
