import {Route, BrowserRouter as Router, Routes} from 'react-router-dom';
import { HomePage, SigninPage, SignupPage } from './routes';
import { PublicLayout } from './layouts/Publiclayouts';
import ProtectedRoute from './layouts/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import { Generate } from './views/Generate';
import { Dashboard } from './routes/Dashboard';
import { CreateEditPage } from './routes/CreateEditPage';
import { MockLoadPage } from './routes/MockLoadPage';
import { MockInterviewPage } from './routes/MockInterviewPage';
import { Feedback } from './routes/Feedback';

export const App = () => {
  return (
    <Router>
      <Routes>
        {/* public routes */}

        <Route path='/signin' element={ <SigninPage />}/>;
        <Route path='/signup' element={ <SignupPage />}/>;

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />}/>
        </Route>

        {/* protected routes */}
        <Route 
          element={
            <ProtectedRoute> 
              <MainLayout /> 
            </ProtectedRoute>
          }
        >
          <Route path='/generate' element={<Generate />}>
            <Route index element={<Dashboard />} />
            {/* create route */}
            <Route path=':interviewId' element={<CreateEditPage />} />
            <Route path='interview/:interviewId' element={<MockLoadPage />} />
            <Route 
              path='interview/:interviewId/start' 
              element={<MockInterviewPage />} 
            />
            <Route path='feedback/:interviewId' element={<Feedback />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
};
