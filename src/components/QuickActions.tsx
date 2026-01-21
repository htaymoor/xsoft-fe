import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Plus, ShoppingCart, FileText, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActions = () => {
  const navigate = useNavigate();

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Button
            className="h-20 flex flex-col items-center justify-center space-y-2"
            onClick={() => navigate('/pos')}
          >
            <Plus className="h-6 w-6" />
            <span>New Sale</span>
          </Button>
          <Button
            variant="outline"
            className="h-20 flex flex-col items-center justify-center space-y-2"
            onClick={() => navigate('/purchase-orders')}
          >
            <ShoppingCart className="h-6 w-6" />
            <span>New Purchase</span>
          </Button>
          <Button
            variant="outline"
            className="h-20 flex flex-col items-center justify-center space-y-2"
            onClick={() => navigate('/products')}
          >
            <Package className="h-6 w-6" />
            <span>Add Product</span>
          </Button>
          <Button
            variant="outline"
            className="h-20 flex flex-col items-center justify-center space-y-2"
            onClick={() => navigate('/reports')}
          >
            <FileText className="h-6 w-6" />
            <span>View Reports</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;