

import './App.css';
import Router from './routes/route';
import { Toaster } from './components/ui/sonner'

function App() {
  return (
    <div className="w-full h-full ">
      <Router />
      <Toaster 
        toastOptions={{
          className: 'toast-custom',
          style: {
            '--success-description-color': 'rgb(34, 197, 94)', // green-600
            '--error-description-color': 'rgb(239, 68, 68)', // red-500
          } as React.CSSProperties,
        }}
      />
    </div>
  );
}

export default App;