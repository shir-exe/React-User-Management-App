import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../auth/Login.jsx';
import SignUp from '../auth/SignUp.jsx';
import Home from './home.jsx';
import MyPosts from '../components/posts&todos/MyPosts.jsx';
import Todos from '../components/posts&todos/Todos.jsx';
import Albums from '../components/albums&photos/Albums.jsx';
import MyInfo from '../components/myInfo/MyInfo.jsx';
import AllPosts from '../components/posts&todos/AllPosts.jsx';
import ProtectedRoute from '../root/ProtectedRoute.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        <Route path="/users/:userId/home" element={<ProtectedRoute><Home /></ProtectedRoute>}>
          <Route index element={<AllPosts />} />
          
          <Route path="posts" element={<MyPosts />}>
             <Route path=":postId" element={<MyPosts />} />
             <Route path=":postId/comments" element={<MyPosts />} />
          </Route>

          <Route path="todos" element={<Todos />} />
          
          <Route path="albums" element={<Albums />}>
            <Route path=":albumId" element={<Albums />} />
          </Route>
          
          <Route path="info" element={<MyInfo />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;