import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { AuthShell } from '../components/AuthShell';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/adm'); 
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login.');
    }
  };

  return (
    <AuthShell>
      <Card className="w-full max-w-md p-2">
        <CardHeader>
          <CardTitle className="text-3xl">Entrar no painel</CardTitle>
          <CardDescription>Use o e-mail e a senha de administração.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-[15px] text-destructive" role="alert">{error}</p>}
            <Button type="submit" className="w-full">Entrar</Button>
            
            <div className="text-center">
              <Link to="/forgot-password" className="text-[15px] font-bold underline underline-offset-4">
                Esqueci minha senha
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
};

export default LoginPage;