# Nómina

## Descripción
Gestiona la remuneración fija mensual y la liquidación de comisiones y propinas mediante Costos Fijos y Caja.

## Requisitos
- Tener permisos para las operaciones correspondientes.
- Configurar el empleado o profesional y su modalidad de remuneración.
- Disponer de una sesión de caja activa para registrar pagos.

## Funcionamiento general
La nómina fija se registra como costo mensual; las comisiones se liquidan por servicios y propinas. Los anticipos seleccionados reducen el saldo a pagar. No registres dos veces un mismo pago.

## Instrucciones detalladas

### NOM-01 - Configuración de remuneración
En Profesionales configura el empleado sin servicios habilitados para nómina fija. Para comisiones configura el profesional que presta servicios. Si recibe ambas remuneraciones, utiliza registros diferenciados.

### NOM-02 - Crear nómina fija
En Costos Fijos pulsa Nuevo Costo, selecciona Nómina Fija y el empleado elegible. Completa nombre, monto actual, mes, año y vencimiento. Configura recurrencia cuando corresponda y guarda.

### NOM-03 - Consultar período
En Costos Fijos selecciona mes y año y revisa los registros de nómina fija. Para comisiones utiliza el rango de fechas del formulario Liquidar Comisiones y Propinas.

### NOM-04 - Registrar anticipos
En Caja abre Nuevo Vale y selecciona Anticipo de nómina fija. Selecciona el empleado asociado a la nómina del mes actual, monto y medio de pago. Revisa los datos antes de confirmar. El anticipo no depende de las comisiones ganadas.

### NOM-05 - Preparar pago de nómina fija
En Caja abre Gasto / Salida y selecciona el costo fijo correspondiente. Liquida un solo costo de nómina por empleado en cada recibo. Revisa el período y beneficiario.

### NOM-06 - Aplicar anticipos
Al agregar el costo de nómina, revisa el selector de vales pendientes y elige los anticipos que vas a descontar. Puedes volver a abrirlo mediante Revisar anticipos. No edites directamente el precio o cantidad del costo fijo.

### NOM-07 - Verificar saldo
El neto de nómina fija es el monto original menos los anticipos seleccionados. No puede ser negativo. Por ejemplo, $1.500.000 menos $300.000 de anticipos deja $1.200.000 por pagar.

### NOM-08 - Liquidar comisiones y propinas
En Caja abre Liquidar Comisiones y Propinas, selecciona profesional y fechas y calcula. Revisa y selecciona comisiones, propinas y vales pendientes. El neto es comisiones más propinas menos vales seleccionados. Si falla la consulta de vales, calcula nuevamente.

### NOM-09 - Registrar pago
Revisa el neto y el medio de pago antes de confirmar la liquidación o registrar y publicar el recibo de salida correspondiente. No confundas un borrador con un pago definitivo.

### NOM-10 - Consultar liquidaciones anteriores
Consulta los recibos de salida y vales en Caja y los costos del período en Costos Fijos. Comprueba el beneficiario, los importes y el estado antes de repetir una operación.

### NOM-11 - Correcciones y restricciones
Si un borrador de nómina no se puede conciliar, no lo publiques. Revisa los anticipos asociados. No fuerces un saldo negativo ni registres otro pago para corregir una diferencia sin revisar el comprobante original.

### NOM-12 - Relación entre Nómina y Caja
Los anticipos y pagos deben quedar identificados en Caja. Consulta también las instrucciones de Caja y Costos Fijos según tus permisos. La referencia del 50% para anticipos de comisiones no constituye un límite obligatorio.
