import { RegistrationWizard } from '@/components/registration-wizard';

export default function RegistroPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Registro de Emprendedores</h1>
      <RegistrationWizard />
    </div>
  );
}