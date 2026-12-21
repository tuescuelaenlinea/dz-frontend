# Caja

## Descripción
Gestiona las sesiones de caja, ventas, ingresos, egresos, abonos, comisiones, propinas, vales, anticipos, cierres e informes financieros del salón.

## Requisitos
- Tener acceso al módulo Caja.
- Configurar categorías, servicios, productos y profesionales.
- Asignar los servicios a los profesionales correspondientes y configurar sus comisiones.
- Abrir una sesión de caja para registrar operaciones que la requieran.
- Identificar el medio de pago real de cada movimiento.

## Funcionamiento general
1. Preparar los catálogos y profesionales.
2. Abrir caja con el efectivo inicial.
3. Registrar recibos, pagos y egresos.
4. Revisar alertas y operaciones pendientes.
5. Liquidar comisiones, propinas y anticipos cuando corresponda.
6. Contar el efectivo y cerrar la sesión.
7. Consultar e imprimir los informes.

## Instrucciones detalladas

### CAJA-00 — Configuración previa
En Categorías, utiliza Nueva Categoría, completa nombre, imagen, icono y orden cuando corresponda, verifica su estado y pulsa Crear.
En Servicios, utiliza Nuevo Servicio. Completa Nombre, Categoría, Tipo Precio, Precio Mín, Precio Max cuando corresponda, Duración, Sesiones, descripción, imagen, Visibilidad y Activo. Pulsa Crear o Actualizar al editar.
La visibilidad Público permite mostrar el servicio a clientes y en caja; Solo Caja (No en reservas) lo reserva para caja; Oculto (Ningún lado) lo oculta.
En Productos, utiliza Nuevo Producto. Completa Nombre, Marca, Línea, Código Barras, Costo, Precio Venta, Stock, Mínimo, Descripción y Activo según corresponda. Pulsa Crear o Actualizar. No se ha identificado una opción Solo Caja para productos.
En Profesionales, utiliza Nuevo Profesional. Completa Nombre, Título, Especialidad, Orden, WhatsApp, Email, Instagram, Porcentaje Global, Biografía y Foto según corresponda. Revisa Estado y Permisos, Médico, Responsable, Habilitado para servicios y comisiones y Permitir reservas de clientes. Pulsa Crear o Actualizar.
Para nómina fija, deshabilita servicios y reservas y asocia el registro a un costo fijo mensual de nómina. Para remuneración mixta, utiliza registros diferenciados. Antes de cambiar de modalidad, liquida comisiones y vales pendientes.
En la tarjeta del profesional, pulsa Servicios. Filtra por categoría, selecciona los servicios y configura Porcentaje para este servicio cuando necesites sustituir el porcentaje global. Deja el campo vacío o utiliza Usar porcentaje global para conservarlo. Pulsa Guardar.
Comprueba que el profesional esté habilitado y tenga asignado el servicio para poder seleccionarlo en el recibo.

### CAJA-01 — Apertura de Caja
1. Ingresa a Caja y pulsa Abrir Caja.
2. Verifica la Fecha y selecciona Turno: Mañana, Tarde o Noche.
3. Cuenta el efectivo inicial y registra Saldo Inicial, incluso si es cero.
4. Registra Observaciones cuando corresponda.
5. Pulsa Abrir Caja y verifica la sesión activa.

### CAJA-02 — Crear recibos
En Ventas, pulsa Nuevo Recibo y selecciona Venta o Ingreso.
Para una venta, identifica al cliente, agrega servicios y productos, asigna profesionales, revisa precios, descuentos y propina, y guarda o publica.
Para ingresos operativos, registra Descripción / Concepto, Cantidad y Monto / Precio, pulsa + Agregar, selecciona el medio de pago y revisa el recibo antes de publicarlo.
Para egresos, selecciona Gasto / Salida en el selector de movimientos, registra los conceptos, valores y medio de pago. Para remuneraciones utiliza Comisiones.

### CAJA-03 — Servicios, productos, profesionales y descuentos
En Agregar Items, selecciona Servicios o Productos y busca el elemento. Pulsa el resultado para agregarlo.
En cada servicio pulsa el nombre del profesional o Asignar y selecciona el profesional correspondiente.
Edita Cantidad y Precio Unitario cuando proceda y comprueba los subtotales. Registra Descuento ($) como valor monetario. Revisa los descuentos de Aliados y utiliza Referidos cuando corresponda; consulta sus manuales específicos.
Para recuperar citas existentes sin recibo, utiliza Acciones rápidas > Citas sin Recibo, según CAJA-12.
Para distribuir propina, registra su monto y abre Distribuir Propina. Selecciona Equitativa (igual para todos), Proporcional (según servicio) o Manual (asignar montos). Revisa la vista previa y, en modo manual, asigna cada monto comprobando que el total coincida con la propina.

### CAJA-04 — Borradores, edición y publicación
Pulsa Guardar Borrador para conservar un recibo sin publicarlo. Localízalo por sus datos en el listado de Caja, ábrelo y realiza las modificaciones necesarias.
Antes de pulsar Publicar Recibo, revisa cliente, servicios, profesionales, productos, precios, descuentos, propina, total y pagos.
Si falla internet, verifica si el recibo ya existe antes de intentar crearlo nuevamente. Publicar no equivale necesariamente a recibir el pago completo.

### CAJA-05 — Pagos, abonos y correcciones
Los abonos corresponden al recibo completo, no a cada cita o servicio.
Abre el recibo y utiliza Registrar Abono. Registra el importe y medio de pago, confirma y verifica el saldo. Cuando esté disponible, utiliza Editar Abono y Actualizar Abono para corregirlo.
Ejemplo: corte $75.000 y uñas $25.000; total $100.000, abono $45.000, saldo $55.000.
Para corregir el medio de un recibo publicado, pulsa su método de pago en el listado o detalle y selecciona el correcto. Para un abono, abre el comprobante y utiliza el control de método de pago del abono. Para un vale, utiliza su propio control de edición. Para una liquidación, localiza el recibo de egreso y utiliza el control si está disponible.
La corrección del medio de pago se admite en recibos publicados o borradores, abonos de esos recibos, vales registrados o pagados y pagos exitosos o pendientes. Corrige el movimiento específico: cambiar el medio general del recibo no implica cambiar sus abonos. Comprueba que el cambio aparezca en Caja y los informes. No registres un segundo pago para corregir únicamente el medio.

### CAJA-06 — Anulación de recibos
Localiza el recibo, abre el comprobante y utiliza Anular recibo y revertir/eliminar citas. Espera el análisis y revisa Registros que se verán afectados.
Cuando se ofrezcan opciones, Revertir a Pendiente (Recomendado) devuelve las citas a pendiente y no pagadas, conservando comisiones, propinas y productos según el formulario. Eliminar Permanentemente elimina las citas junto con sus productos, comisiones y propinas según el formulario.
Revisa los efectos sobre pagos, abonos, comisiones, propinas, inventario, vales y costos fijos que informe la vista previa. No confirmes si los efectos no corresponden a tu intención.
Pulsa Confirmar Anulación, revisa Resumen de Anulación y utiliza Entendido y Recargar. Si aparece No se puede anular, revisa la advertencia y no fuerces el proceso.

### CAJA-07 — Comisiones y propinas
Abre Comisiones y selecciona Profesional, Desde y Hasta. Pulsa Calcular Comisiones. Selecciona las comisiones y propinas a pagar y los vales a descontar.
Completa Notas del Pago, selecciona Método de Pago y revisa Neto a Pagar: comisiones más propinas menos vales.
Pulsa Generar Recibo. No se admite un neto negativo ni una liquidación sin comisiones o propinas seleccionadas. Si falla la consulta de vales, calcula nuevamente.
Para corregir el medio de pago utiliza el control disponible del comprobante. Para corregir conceptos liquidados, revisa la anulación y sus efectos sobre comisiones, propinas y vales antes de confirmar.

### CAJA-08 — Vales y anticipos
En Nuevo Vale, selecciona Profesional, Monto, Sesión de Caja y Método de Pago. Revisa el disponible y las advertencias: el formulario muestra el 50% del saldo ganado del mes como referencia, no como límite obligatorio. Completa las notas y confirma. Comprueba el vale pendiente.
Para nómina fija, utiliza Nuevo anticipo de nómina fija, selecciona el empleado asociado al costo fijo de nómina del mes, registra Monto, Método de Pago y Notas. Confirma. El anticipo se descontará al liquidar la nómina mensual.
Consulta los vales pendientes y corrige el método de pago mediante el control del vale. Antes de anular un movimiento, revisa los efectos informados por el sistema.

**Pago de nómina fija con descuento de anticipos**
1. Con caja abierta, crea un recibo de Gasto / Salida y pulsa Importar Costos Fijos Pendientes.
2. Selecciona la nómina del empleado y período correspondiente. Revisa y selecciona los anticipos pendientes que vas a descontar.
3. Comprueba el bruto, los anticipos y el neto. Ejemplo: $1.200.000 menos $608.000 = $592.000. No restes los anticipos dos veces.
4. Si dejas un borrador, al reabrirlo verifica los anticipos y el neto. Si aparece una advertencia de conciliación, no publiques ni dupliques el recibo.
5. Selecciona el medio real y pulsa Registrar Gasto. Revisa la confirmación y comprueba el recibo publicado, el costo pagado y los anticipos descontados.
6. Para anular, consulta CAJA-06. Comprueba que el costo vuelva a pendiente y verifica los anticipos antes de liquidar nuevamente. No anules un anticipo real solo por anular la nómina.
Si otra persona cierra la caja o falla la autenticación, verifica la sesión activa y vuelve a iniciar sesión si es necesario. Consulta el estado del recibo antes de repetir la operación.

### CAJA-09 — Cierre de Caja
Revisa borradores, citas sin recibo, medios de pago, ingresos y egresos. Cuenta físicamente el efectivo.
Pulsa Cerrar Caja, registra Saldo Final Real y completa la información de cierre. Confirma.
El saldo esperado de efectivo corresponde al saldo inicial más entradas de efectivo menos salidas de efectivo. La diferencia es el saldo real menos el esperado.
Si hay borradores, Aceptar permite cerrar dejando los borradores sin sesión; Cancelar permite regresar para publicarlos o eliminarlos primero.
Si aparecen recibos sueltos, revisa los movimientos antes de utilizar Asignar y cerrar caja. Consulta el reporte generado.

### CAJA-10 — Historial e impresión
En Acciones rápidas, abre Historial de Sesiones y selecciona la sesión que deseas consultar. Revisa movimientos, saldo final y diferencias. El modo histórico no incluye borradores.
Para imprimir un recibo publicado, abre su detalle y pulsa Imprimir. Revisa el comprobante y selecciona Imprimir o Imprimir (Red) en Android cuando corresponda.
En el reporte de cierre utiliza Imprimir / Guardar PDF. Permite las ventanas emergentes si el navegador bloquea la impresión.

### CAJA-11 — Reportes financieros
Abre Reportes y selecciona el informe correspondiente.
En Informe financiero, selecciona Desde, Hasta, Tipo, Medio y Concepto; pulsa Consultar. Pulsa un concepto o medio para desplegar sus movimientos y un movimiento para consultar el detalle. Utiliza Imprimir / PDF o Excel (CSV). El informe utiliza la fecha real de pago; el movimiento neto no equivale a utilidad contable.
En Libro Diario, selecciona el período, pulsa Consultar y revisa movimientos, saldo inicial, ingresos, egresos y saldo final. Utiliza Imprimir Libro Diario.
En Libro Mayor, selecciona Fecha Inicio, Fecha Fin y Valor Inicial del Período. Pulsa Generar Reporte y revisa los resultados. Utiliza Imprimir.

### CAJA-12 — Alertas y operaciones pendientes
Según la copia local del backend, las alertas incluyen costos mensuales pendientes vencidos o que vencen dentro de los próximos dos días. Se ordenan por vencimiento. Configura el día de pago del costo mensual; si supera los días del mes, se utiliza el último día. La anticipación de dos días y la duración de diez segundos están definidas en código, no en un formulario identificado. El Toast de costos fijos aparece al cargar Caja con sesión activa cuando el sistema devuelve alertas de vencimiento. Muestra hasta cinco costos y un contador adicional. Se oculta a los 10 segundos o manualmente. Pulsa Ver detalles completos o consulta Alertas de costos desde Acciones rápidas. Cerrar la alerta no equivale a pagar el costo.
La alerta de citas sin recibo consulta cada 45 segundos con caja abierta y evita interrumpir las ventanas operativas contempladas en el control. Intenta reproducir un sonido; el navegador puede bloquearlo. También puede consultarse manualmente desde Acciones rápidas > Citas sin Recibo.
Revisa los clientes, estados y servicios. Selecciona las citas correspondientes y pulsa Crear Recibos. El sistema agrupa por cliente y fecha, identificando al cliente por correo o teléfono; si faltan ambos, trata cada cita por separado. Revisa los recibos generados. El proceso envía Bold como medio inicial en una operación sin pago; esto no acredita un cobro.
Omitir por ahora cierra la alerta sin resolver las citas. Cancelar permite cancelar las citas seleccionadas para esa acción; revisa cuidadosamente la selección.
Distingue las citas sin recibo, los borradores pendientes y los recibos sin sesión. Consulta CAJA-09 para gestionar estos últimos al cerrar.
