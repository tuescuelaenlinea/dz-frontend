'use client';
import {useState} from 'react';
import ModalInstrucciones from './ModalInstrucciones';

const contenido = `# Reservar cita

## Descripción
Reserva los servicios del salón desde la página web.

## Requisitos
Ten disponibles tus datos de contacto y revisa los horarios ofrecidos.

## Funcionamiento general
Selecciona los servicios y horarios, completa tus datos y revisa la reserva antes de confirmarla.

## Instrucciones detalladas

### Selecciona tu servicio
Elige el servicio que deseas reservar.

### Selecciona el profesional
Selecciona una de las opciones disponibles.

### Elige fecha y hora
Escoge un horario disponible. Puedes agregar otros servicios cuando el formulario lo permita.

### Tus datos de contacto
Comprueba tu nombre, teléfono y correo cuando corresponda.

### Define el monto a pagar
Revisa el total y las opciones de pago ofrecidas. Si eliges un pago inicial, respeta el mínimo indicado.

### Selecciona tu método de pago
Selecciona el método disponible y sigue las instrucciones de confirmación. Comprueba el resultado antes de repetir la reserva.
`;

export default function AyudaReservaWeb(){
 const [abierto,setAbierto]=useState(false);
 return <><button type="button" onClick={()=>setAbierto(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-500 bg-slate-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"><span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full border border-blue-300 text-blue-300">?</span>Cómo reservar</button>{abierto&&<ModalInstrucciones titulo="Cómo reservar" contenido={contenido} onClose={()=>setAbierto(false)}/>}</>;
}
