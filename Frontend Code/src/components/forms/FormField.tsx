'use client';

import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface FormFieldProps {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  form: UseFormReturn<any>;
  validation?: z.ZodTypeAny;
  helperText?: string;
}

export function FormField({
  name,
  label,
  type = 'text',
  placeholder,
  required = false,
  form,
  validation,
  helperText
}: FormFieldProps) {
  const { register, formState: { errors, touchedFields, dirtyFields } } = form;
  const error = errors[name];
  const isTouched = touchedFields[name];
  const isDirty = dirtyFields[name];
  const isValid = isTouched && isDirty && !error;

  return (
    <div className="relative mb-4">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          {...register(name)}
          type={type}
          id={name}
          placeholder={placeholder}
          className={`
            w-full px-3 py-2 border rounded-md
            focus:outline-none focus:ring-2 focus:ring-opacity-50
            ${error ? 
              'border-red-500 focus:border-red-500 focus:ring-red-200' : 
              isValid ?
                'border-green-500 focus:border-green-500 focus:ring-green-200' :
                'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
            }
          `}
        />
        
        {/* Status Icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          {error && (
            <AlertCircle className="h-5 w-5 text-red-500" />
          )}
          {isValid && (
            <CheckCircle className="h-5 w-5 text-green-500" />
          )}
        </div>
      </div>

      {/* Helper Text */}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-sm text-red-500">
          {error.message?.toString()}
        </p>
      )}
    </div>
  );
}

// Example usage:
/*
const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

function MyForm() {
  const form = useForm({
    resolver: zodResolver(schema)
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FormField
        name="email"
        label="Email"
        type="email"
        required
        form={form}
        validation={schema.shape.email}
        helperText="We'll never share your email"
      />
    </form>
  );
}
*/