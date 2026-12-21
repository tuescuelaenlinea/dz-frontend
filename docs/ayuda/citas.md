# Citas

## Descripción
Permite registrar, programar y gestionar los servicios de los clientes desde cinco puntos de DZSalon. El estado de la cita y el estado del pago son independientes.

## Requisitos
- Tener acceso al módulo correspondiente.
- Configurar servicios, profesionales y horarios cuando corresponda.
- Identificar al cliente y revisar los datos de contacto.
- Disponer de una sesión de caja activa cuando el flujo lo requiera.

## Funcionamiento general
Selecciona la modalidad de creación adecuada, revisa los datos del servicio y del cliente, consulta la cita generada y verifica su relación con el recibo. Confirmar una reserva o un borrador no acredita un pago.

## Instrucciones detalladas

### CITAS-01 - Formas de crear una cita
Existen cinco modalidades: Caja mediante recibo, reserva web, Agenda, panel del profesional y Control de Citas. Utiliza Caja o Control de Citas para preparar ventas, Agenda para programar horarios, reserva web para reservas del cliente y el panel del profesional para su operación.

### CITAS-02 - Desde Caja
Abre un recibo de venta, identifica al cliente, agrega servicios y asigna profesionales. Al agregar un servicio se crea una cita; agregar un producto no crea una cita. Revisa los valores y guarda el borrador o publica el recibo según corresponda. Consulta el manual de Caja para pagos y publicación.

### CITAS-03 - Desde reserva web
Selecciona servicios, profesional cuando corresponda, fecha y horario. Completa nombre, teléfono y demás datos solicitados. Selecciona el método de pago y confirma la reserva. Se crea una cita por servicio, agrupadas mediante un identificador común. Si eliges una modalidad con pago inicial, el formulario exige al menos el 50% del total y no permite superar el total. Verifica la confirmación antes de repetir una solicitud.

### CITAS-04 - Desde Agenda
Selecciona fecha y espacio horario del profesional. En Crear Cita Rápida selecciona el servicio, revisa Hora Finalización y Precio Inicial y pulsa Crear Cita. La cita nace pendiente con datos provisionales del cliente. Completa los datos reales desde el panel lateral de detalles.

### CITAS-05 - Desde el panel del profesional
Con sesión de caja activa, abre Nueva Venta, agrega servicios y productos, revisa cliente, profesionales y valores y pulsa Confirmar. Se solicita un recibo de venta en borrador. Si aparece una operación pendiente, utiliza Reintentar para recuperar la solicitud original, sin crear otra venta.

### CITAS-06 - Desde Control de Citas
En el panel administrativo selecciona Control de Citas (primera pestaña, distinta de Citas). Busca servicios o productos o navega por categorías. Pulsa los elementos para agregarlos a Nuevo Recibo. Identifica al cliente mediante Cliente o Buscar, completa Datos adicionales cuando corresponda y despliega los items para revisar sus detalles. Revisa cantidades, valores, propina y total. Pulsa Confirmar. El sistema solicita un recibo de venta en borrador; esto no equivale a publicar ni a cobrar.

### CITAS-07 - Consultar citas
En la pestaña Citas del panel administrativo selecciona el rango de fechas y el filtro de estado. Revisa los totales y abre la cita correspondiente. La pantalla de listado administrativo independiente permite además buscar por nombre, código, teléfono o servicio y filtrar por fecha y pago.

### CITAS-08 - Identificar y registrar clientes
En el detalle de Agenda abre el selector de cliente. Busca por nombre o contacto y selecciona el registro correcto. Si no existe, utiliza el registro de cliente nuevo: nombre y teléfono obligatorios, correo opcional. Verifica que la cita quede vinculada al cliente correcto.

### CITAS-09 - Editar y reprogramar
Abre el detalle de la cita en Agenda y selecciona el dato que necesitas modificar: cliente, servicio, profesional, fecha, hora, duración o precio. Cambiar el servicio retira la asignación del profesional; vuelve a seleccionarlo. Al cambiar hora y duración se verifica disponibilidad. En el formulario de edición de Citas utiliza Guardar Cambios. El formulario advierte que no se puede modificar el precio de una cita completada. Revisa el recibo asociado antes de modificar valores.

### CITAS-10 - Confirmar citas
En el listado administrativo independiente de Citas abre el detalle de una cita pendiente y utiliza la acción de confirmar. Comprueba el estado Confirmada. No confundas esta acción con Confirmar en Nuevo Recibo ni con el registro de un pago.

### CITAS-11 - Completar citas
En el detalle del listado administrativo independiente, utiliza la acción de completar cuando la cita esté confirmada y el servicio haya finalizado. Verifica el estado Completada y consulta por separado el estado financiero.

### CITAS-12 - Pagos y abonos
Utiliza preferentemente Caja y abre el recibo asociado. Registra el abono real, selecciona su medio de pago y verifica el saldo. Consulta CAJA-05. En la pestaña Citas, seleccionar el método de pago mediante su control también cambia la cita a Completada y Pagada; no lo utilices como una simple corrección del medio ni para registrar un abono parcial.

### CITAS-13 - Cancelar citas
En el detalle del listado administrativo independiente, la acción de cancelar está disponible para citas pendientes. Revisa el recibo y los pagos antes de utilizarla. Cancelar una cita no debe interpretarse como devolución de dinero. Para revertir movimientos financieros consulta CAJA-06. El listado también ofrece volver a pendiente desde Cancelada.

### CITAS-14 - Eliminar citas y restricciones
Desde el detalle de Agenda utiliza Eliminar Cita solo cuando esté habilitado. Una cita sin recibo ni pagos puede eliminarse si supera las validaciones. Si tiene un borrador exclusivo sin pagos, se elimina también ese borrador. Si comparte un borrador sin pagos, se retira la cita y se recalcula el recibo. Los recibos publicados o anulados y los pagos asociados bloquean la eliminación directa. Una cita completada requiere confirmación adicional cuando se permite eliminarla. Revisa las advertencias y no fuerces la operación.

### CITAS-15 - Relación entre citas y recibos
Comprueba el recibo asociado antes de registrar pagos o repetir una venta. Los abonos de Caja corresponden al recibo completo. Consulta CAJA-05 para pagos y CAJA-06 para anulaciones.

### CITAS-16 - Citas sin recibo
Con caja abierta, consulta Acciones rápidas > Citas sin Recibo. Revisa las citas y selecciona las que corresponda recuperar mediante Crear Recibos. Verifica los borradores generados antes de publicar. Consulta CAJA-12.
