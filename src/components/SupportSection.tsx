import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { MessageCircle, Settings, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SupportSection = () => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Support</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Need help? Contact our support team.
          </p>
          <Button className="w-full" onClick={() => navigate('/support')}>
            <MessageCircle className="h-4 w-4 mr-2" />
            Start Chat
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Configure system settings and preferences.
          </p>
          <Button variant="outline" className="w-full" onClick={() => navigate('/settings')}>
            <Settings className="h-4 w-4 mr-2" />
            Open Settings
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <HelpCircle className="h-5 w-5" />
            <span>Help</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Access documentation and tutorials.
          </p>
          <Button variant="outline" className="w-full" onClick={() => navigate('/help')}>
            <HelpCircle className="h-4 w-4 mr-2" />
            Get Help
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SupportSection;