# Vales y liquidaciones

## Descripción
Registra anticipos a empleados y profesionales y aplica sus descuentos al liquidar nómina fija o comisiones y propinas.

## Requisitos
- Acceso autorizado a Caja.
- Sesión activa para registrar anticipos y liquidaciones.
- Empleado o profesional correctamente configurado.

## Funcionamiento general
El vale representa dinero anticipado, no un nuevo pago al liquidarlo. Comprueba su recibo de salida y descuéntalo una sola vez.

## Instrucciones detalladas

### VAL-01 - Tipos de vales
Distingue Vale por Comisiones y Anticipo de nómina fija. Para remuneración mixta utiliza el registro correspondiente a cada modalidad.

### VAL-02 - Crear vale por comisiones
En Caja, sección Vales, pulsa Nuevo y selecciona Vale por Comisiones. Elige profesional, monto positivo, método de pago y notas opcionales. El 50% del saldo ganado es una referencia, no un límite obligatorio. Confirma una sola vez.

### VAL-03 - Crear anticipo de nómina fija
Selecciona Anticipo de nómina fija y el empleado asociado a un costo de nómina del mes actual. Indica monto, medio de pago y notas. Si no aparece el empleado, revisa su configuración y costo fijo. Consulta NOM-04.

### VAL-04 - Consultar vales pendientes
En Caja revisa Vales de esta sesión y Vales globales. Comprueba profesional, código, monto y medio de pago antes de liquidar.

### VAL-05 - Estados y filtros
En Gestión de Vales filtra por profesional, estado y fechas. Registrado identifica un vale pendiente de liquidación; Pagado indica que se marcó como liquidado; Cancelado indica que se cambió su estado. Comprueba también el recibo asociado.

### VAL-06 - Notificaciones
Cuando el formulario ofrece notificación por WhatsApp, actívala si corresponde. En Gestión de Vales puedes solicitar el envío de un vale registrado que figura sin notificación. No crees otro vale para reenviar un aviso.

### VAL-07 - Liquidar comisiones y propinas
En Caja abre Liquidar Comisiones y Propinas. Selecciona profesional y rango de fechas, pulsa Calcular Comisiones y revisa los conceptos disponibles.

### VAL-08 - Seleccionar anticipos
Selecciona los vales pendientes que descontarás. Para nómina fija importa el costo desde Gasto / Salida y usa el selector Vales Pendientes o Revisar anticipos. Pulsa Aplicar selección. Verifica que el descuento no supere la remuneración correspondiente.

### VAL-09 - Registrar liquidación
Comprueba comisiones y propinas menos vales seleccionados, o costo fijo menos anticipos. Revisa el medio de pago y genera el recibo correspondiente. Para nómina fija utiliza Registrar Gasto. Comprueba el comprobante y los estados antes de repetir una operación.

### VAL-10 - Correcciones administrativas
No uses Marcar como pagado ni Cancelar directamente sin revisión administrativa del recibo asociado y sus efectos financieros. Prefiere la liquidación habitual. La eliminación completa es exclusiva del superadministrador, requiere confirmación y escribir el código exacto; elimina registros vinculados y es irreversible. No la uses para corregir un pago real sin conciliación previa.

### VAL-11 - Evitar duplicados
Pulsa Crear Vale una sola vez. Si se interrumpe la conexión, revisa los vales existentes y recupera los datos originales cuando el sistema lo solicite. No cambies el importe ni inicies otro vale hasta resolver la operación pendiente.

### VAL-12 - Panel profesional
Desde tu Caja autorizada consulta los vales visibles y utiliza Nuevo Vale cuando corresponda. Completa los campos solicitados, revisa el monto y el medio de pago y confirma una sola vez. Si no tienes acceso a una operación administrativa, solicita ayuda al responsable de Caja.
