import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
  BookOpen, 
  Shield, 
  Zap, 
  Palette, 
  Smartphone, 
  Users, 
  Heart,
  ArrowLeft
} from 'lucide-react';
import { getTextColor, getSecondaryTextColor, getMutedTextColor } from '../utils/colors';

const About = () => {
  const { isDarkMode } = useTheme();

  const features = [
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: "Smart Note Taking",
      description: "Create, organize, and manage your notes with powerful categorization and tagging system."
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Secure & Private",
      description: "Your notes are encrypted and stored securely. Your privacy is our top priority."
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Lightning Fast",
      description: "Built with modern technologies for instant loading and smooth performance."
    },
    {
      icon: <Palette className="h-8 w-8" />,
      title: "Beautiful Themes",
      description: "Switch between light and dark themes to match your preference and environment."
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: "Fully Responsive",
      description: "Works perfectly on desktop, tablet, and mobile devices with responsive design."
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "User Friendly",
      description: "Intuitive interface designed for the best user experience and productivity."
    }
  ];

  const techStack = [
    { name: "React.js", description: "Frontend framework" },
    { name: "Node.js", description: "Backend runtime" },
    { name: "Express.js", description: "Web application framework" },
    { name: "MongoDB", description: "NoSQL database" },
    { name: "Tailwind CSS", description: "Utility-first CSS framework" },
    { name: "Vite", description: "Build tool and dev server" }
  ];

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
          
          <div className="text-center">
            <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${getTextColor(isDarkMode)}`}>
              About Mynotebook
            </h1>
            <p className={`text-xl ${getSecondaryTextColor(isDarkMode)} max-w-3xl mx-auto`}>
              A modern, secure, and beautiful note-taking application designed to help you capture your thoughts, 
              memories, and ideas with ease.
            </p>
          </div>
        </div>

        {/* Mission Statement */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-12">
          <div className="text-center">
            <Heart className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className={`text-2xl font-bold mb-4 ${getTextColor(isDarkMode)}`}>Our Mission</h2>
            <p className={`text-lg ${getSecondaryTextColor(isDarkMode)} max-w-2xl mx-auto`}>
              To provide a simple, secure, and beautiful platform for capturing and organizing your thoughts, 
              memories, and ideas. We believe that everyone deserves a digital space that feels personal and 
              helps them stay productive.
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mb-12">
          <h2 className={`text-3xl font-bold text-center mb-8 ${getTextColor(isDarkMode)}`}>
            Why Choose Mynotebook?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md dark:hover:shadow-lg"
              >
                <div className="text-blue-600 dark:text-blue-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${getTextColor(isDarkMode)}`}>
                  {feature.title}
                </h3>
                <p className={`${getSecondaryTextColor(isDarkMode)}`}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-12">
          <h2 className={`text-3xl font-bold text-center mb-8 ${getTextColor(isDarkMode)}`}>
            Built with Modern Technologies
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {techStack.map((tech, index) => (
              <div 
                key={index}
                className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <h3 className={`font-semibold mb-1 ${getTextColor(isDarkMode)}`}>
                  {tech.name}
                </h3>
                <p className={`text-sm ${getMutedTextColor(isDarkMode)}`}>
                  {tech.description}
                </p>
              </div>
            ))}
          </div>
        </div>


      </div>
    </div>
  );
};

export default About;
