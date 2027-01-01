← Back to [MAIN](MAIN.md)

# Admin panel

- **Module:** Admin panel
- **Module code:** ADMIN
- **Version:** v1.4
- **Status:** Approved
- **Last updated:** 2027-01-01

## Description

The admin panel under the `(admin)` route group (`/admin`): the dashboard, the product list (`/admin/products`) and the product edit page (`/admin/products/[id]`), with their server actions (current profile, logout, products), admin components, admin Supabase queries and the Cloudinary image integration. Products are rows of the Supabase table `gifts`; their images are hosted on Cloudinary.

Access to `/admin` pages is guarded by the request proxy ([AUTH.md](AUTH.md)). Every product server action also checks the caller itself (REQ-ADMIN-010), because a server action can be called by an HTTP request to any route, not only from the page that uses it.

All UI text is in Spanish. Texts quoted in the requirements are exact. No admin-facing text mentions Cloudinary or image cleanup: a failure to remove an image from Cloudinary is never shown to the admin, only logged on the server for the developer.

**Product data** (columns of `gifts` used by the admin): `id`, `name`, `description`, `category` (`ROMANTIC`, `SPECIAL_DATE` or `BIRTHDAY`, labelled "Romántico", "Fecha Especial", "Cumpleaños"), `price` (in CUP), `image_url`, `image_public_id` (the image's Cloudinary public ID, added by REQ-DB-003 in [DATABASE.md](DATABASE.md)), `is_active` (only active products are shown on the public site) and `created_at`. The admin queries map `image_url` to `imageUrl` and `image_public_id` to `imagePublicId`. The shared `Gift` type in `src/types.d.ts` is not changed: the admin code uses its own type that extends it with `imagePublicId`.

**Dependency on the database.** The code of PH-ADMIN-2 writes `image_public_id`, so the migration of REQ-DB-003 must be applied to the production project before that code is run against it ([DATABASE.md](DATABASE.md), "Order of application").

## Requirements

### REQ-ADMIN-001 — Admin layout and navigation

Every `/admin` page is rendered inside the admin layout: a sticky top navigation bar and the page content in a centred container. The bar holds:
- a brand link to `/admin` with the text "Panel Admin" (hidden on small screens);
- the links "Dashboard" (`/admin`) and "Productos" (`/admin/products`), in the bar on screens from the `sm` breakpoint up and in a second row below the bar on smaller screens;
- the "Cerrar sesión" button (REQ-ADMIN-002).

**Acceptance criteria**

- **AC-ADMIN-001-1**
  - **Given** an authenticated user on any `/admin` page
  - **When** the page is rendered
  - **Then** the navigation bar shows links "Dashboard" to `/admin` and "Productos" to `/admin/products`, and a "Cerrar sesión" button

### REQ-ADMIN-002 — Logout

The "Cerrar sesión" button submits a form to the server action `logoutAction`, which signs the user out of Supabase and redirects to `/auth/login`.

**Acceptance criteria**

- **AC-ADMIN-002-1**
  - **Given** a signed-in user on an `/admin` page
  - **When** they click "Cerrar sesión"
  - **Then** the Supabase session is signed out and the browser is redirected to `/auth/login`

### REQ-ADMIN-003 — Dashboard

`/admin` shows:
- the heading "Hola, {name} 👋", where `{name}` is the current user's profile name, obtained through the server action `getCurrentProfileAction` (it returns the `profile` of `getCurrentProfile`, [AUTH.md](AUTH.md));
- the text "Bienvenido al panel de administración de Destinos Únicos";
- a card "Productos" with the text "Gestiona los productos del catálogo", linking to `/admin/products`.

**Acceptance criteria**

- **AC-ADMIN-003-1**
  - **Given** a signed-in user whose profile name is "Ana"
  - **When** they open `/admin`
  - **Then** the page shows "Hola, Ana 👋", the welcome text, and a "Productos" card linking to `/admin/products`

### REQ-ADMIN-004 — Product list

`/admin/products` shows:
- the breadcrumb "Dashboard" (link to `/admin`) › "Productos";
- the heading "Productos";
- the count "{n} producto en el catálogo" when `n` is 1, "{n} productos en el catálogo" otherwise;
- a grid of product cards (REQ-ADMIN-005) with 1, 2 or 3 columns depending on screen width.

The list holds **all** products, active and inactive, newest first (`created_at` descending), read by the admin query `getAllGifts`. If the query fails, the error is logged on the server and the list is empty. With no products, the page shows the empty state with the text "No hay productos en el catálogo" instead of the grid.

**Acceptance criteria**

- **AC-ADMIN-004-1**
  - **Given** two products, one active and one inactive
  - **When** an admin opens `/admin/products`
  - **Then** both are shown, the newest first, and the count reads "2 productos en el catálogo"
- **AC-ADMIN-004-2**
  - **Given** exactly one product
  - **When** an admin opens `/admin/products`
  - **Then** the count reads "1 producto en el catálogo"
- **AC-ADMIN-004-3**
  - **Given** no products
  - **When** an admin opens `/admin/products`
  - **Then** the page shows "No hay productos en el catálogo" and no grid

### REQ-ADMIN-005 — Product card

Each card in the list shows:
- the product image, or a placeholder icon when it has none;
- a status badge over the image, "Activo" or "Inactivo";
- the name;
- the description, cut to two lines;
- the category label;
- the price as `$` followed by the price with two decimals (e.g. `$1500.00`).

The image and text area is a link to `/admin/products/{id}`. Below it, outside the link, a footer row holds an "Eliminar" button that opens the delete confirmation dialog (REQ-ADMIN-016) for that product.

**Acceptance criteria**

- **AC-ADMIN-005-1**
  - **Given** an active product "Caja sorpresa", category `BIRTHDAY`, price 1500, with an image
  - **When** its card is rendered
  - **Then** it shows the image, the badge "Activo", the name, the label "Cumpleaños" and "$1500.00", and the image and name are inside a link to `/admin/products/{id}`
- **AC-ADMIN-005-2**
  - **Given** an inactive product with no image
  - **When** its card is rendered
  - **Then** it shows the placeholder icon instead of an image and the badge "Inactivo"
- **AC-ADMIN-005-3**
  - **Given** a product card
  - **When** it is rendered
  - **Then** it holds an "Eliminar" button that is not inside the link, and clicking it opens the delete confirmation dialog for that product without navigating

### REQ-ADMIN-006 — Product edit page

`/admin/products/{id}` loads the product with the admin query `getGiftById`. If there is no such product (or the query fails, which is logged on the server), the page responds with Next.js's not-found page. Otherwise it shows:
- the breadcrumb "Dashboard" › "Productos" › product name;
- the heading "Editar producto";
- the text "Modifica la información de "{name}"";
- the edit form, with the status banner (REQ-ADMIN-008), the product fields (REQ-ADMIN-013) filled with the product's current values, the submit button "Guardar cambios" ("Guardando…" while saving) and the button "Cancelar", which goes to `/admin/products`;
- below the form, a separate danger-zone block with the button "Eliminar producto", which opens the delete confirmation dialog (REQ-ADMIN-016).

**Acceptance criteria**

- **AC-ADMIN-006-1**
  - **Given** an existing product
  - **When** an admin opens `/admin/products/{id}`
  - **Then** the page shows "Editar producto" and the form fields hold the product's name, description, category and price, with its image as the preview
- **AC-ADMIN-006-2**
  - **Given** an id with no product
  - **When** `/admin/products/{id}` is opened
  - **Then** the not-found page is shown
- **AC-ADMIN-006-3**
  - **Given** the edit form
  - **When** the admin clicks "Cancelar"
  - **Then** the browser goes to `/admin/products`
- **AC-ADMIN-006-4**
  - **Given** the edit page
  - **When** the admin clicks "Eliminar producto"
  - **Then** the delete confirmation dialog opens for that product

### REQ-ADMIN-007 — Save product changes

Submitting the edit form calls the server action `updateProductAction(id, formData)`, which, in this order:
1. checks authorization (REQ-ADMIN-010);
2. validates the data (REQ-ADMIN-011, with the image optional);
3. if a new image file was sent, uploads it to the Cloudinary folder `destinos-unicos/gifts`. If the upload fails, it returns the error "Error al subir la imagen" and saves nothing;
4. reads the product's current `image_public_id`;
5. updates the row's `name`, `description`, `category` and `price` and, when an image was uploaded, its `image_url` and `image_public_id`. If the update fails, it deletes the image just uploaded (if any) and returns the database error message. If the update returns no error but changes no row (the product no longer exists, or the database's access rules block the write), it is also a failure: it deletes the image just uploaded (if any), does not delete the previous image, refreshes nothing and returns the error "No se pudo guardar el producto";
6. if the update replaced the image and the previous `image_public_id` was not NULL, deletes the previous image from Cloudinary. If that delete fails, the failure is only logged on the server and the result is still a success;
7. refreshes `/admin/products`, `/admin/products/{id}`, `/` and `/catalog`.

On success the form shows "Producto actualizado correctamente" and refreshes the page data. On any error it shows the returned error message.

**Acceptance criteria**

- **AC-ADMIN-007-1**
  - **Given** an authorized admin and valid data with no new image
  - **When** `updateProductAction` runs
  - **Then** the row's name, description, category and price are updated, `image_url` and `image_public_id` are not changed, no Cloudinary call is made, the four paths are refreshed and the result is a success
- **AC-ADMIN-007-2**
  - **Given** valid data with a new image, and a product whose `image_public_id` is `destinos-unicos/gifts/old`
  - **When** `updateProductAction` runs and the upload returns URL `U` and public ID `destinos-unicos/gifts/new`
  - **Then** the row gets `image_url` `U` and `image_public_id` `destinos-unicos/gifts/new`, `destinos-unicos/gifts/old` is deleted from Cloudinary after the update, and the result is a success
- **AC-ADMIN-007-3**
  - **Given** valid data with a new image
  - **When** the upload fails
  - **Then** the row is not updated and the result is an error with "Error al subir la imagen"
- **AC-ADMIN-007-4**
  - **Given** valid data with a new image that uploads successfully
  - **When** the row update fails
  - **Then** the image just uploaded is deleted from Cloudinary, the previous image is not deleted, and the result is an error with the database message
- **AC-ADMIN-007-5**
  - **Given** an update that replaced the image of a product whose previous `image_public_id` was not NULL
  - **When** deleting the previous image fails
  - **Then** the failure is logged on the server and the result is a success
- **AC-ADMIN-007-6**
  - **Given** an update that replaced the image of a product whose previous `image_public_id` was NULL
  - **When** `updateProductAction` runs
  - **Then** no previous image is deleted and the result is a success
- **AC-ADMIN-007-7**
  - **Given** the edit form
  - **When** the save succeeds, or fails with an error message
  - **Then** the form shows "Producto actualizado correctamente", or the error message
- **AC-ADMIN-007-8**
  - **Given** valid data with a new image that uploads with public ID `N`, and a product whose `image_public_id` is `destinos-unicos/gifts/old`
  - **When** the row update returns no error but changes no row
  - **Then** `N` is deleted from Cloudinary, `destinos-unicos/gifts/old` is not deleted, no path is refreshed, and the result is an error with "No se pudo guardar el producto"
- **AC-ADMIN-007-9**
  - **Given** valid data with no new image
  - **When** the row update returns no error but changes no row
  - **Then** no Cloudinary call is made and the result is an error with "No se pudo guardar el producto"

### REQ-ADMIN-008 — Enable and disable a product

The edit page's status banner shows "Producto activo" with "Visible para los clientes en el catálogo", or "Producto inactivo" with "Oculto del catálogo público". Its button reads "Deshabilitar" for an active product and "Habilitar" for an inactive one, and "Procesando…" while running. The button calls the server action `toggleProductAction(id, is_active)`, which checks authorization (REQ-ADMIN-010), sets `is_active` to the given value and refreshes `/admin/products`, `/admin/products/{id}`, `/` and `/catalog`. If the update fails, it returns the database error message; if it returns no error but changes no row (the product no longer exists, or the database's access rules block the write), it refreshes nothing and returns the error "No se pudo cambiar el estado del producto". On success the banner switches state and the page shows "Producto habilitado" or "Producto deshabilitado"; on error it shows the returned error message.

**Acceptance criteria**

- **AC-ADMIN-008-1**
  - **Given** an authorized admin and an active product
  - **When** they click "Deshabilitar"
  - **Then** `is_active` is set to false, the four paths are refreshed, the banner shows "Producto inactivo" and the message "Producto deshabilitado" is shown
- **AC-ADMIN-008-2**
  - **Given** an inactive product
  - **When** the admin clicks "Habilitar"
  - **Then** `is_active` is set to true and the message "Producto habilitado" is shown
- **AC-ADMIN-008-3**
  - **Given** the toggle
  - **When** the database update fails
  - **Then** the status does not change and the error message is shown
- **AC-ADMIN-008-4**
  - **Given** the toggle
  - **When** the database update returns no error but changes no row
  - **Then** no path is refreshed, the result is an error with "No se pudo cambiar el estado del producto", the banner does not change and that message is shown

### REQ-ADMIN-009 — Cloudinary helpers

`src/lib/cloudinary.ts` configures Cloudinary from the environment variables `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`, and provides:
- `uploadImage(buffer, folder)`: uploads the image (sent as a base64 data URI) to the given folder. It returns `{ success: true, url, publicId }` with the secure URL and the public ID, or, on failure, logs the error and returns `{ success: false, error: "Error al subir la imagen" }`;
- `deleteImage(publicId)`: deletes the image. It returns `{ success: true }`, or, on failure, logs the error and returns `{ success: false }`;
- `getImageUrl(publicId, width = 800)`: returns a secure URL of the image scaled to the given width.

**Acceptance criteria**

- **AC-ADMIN-009-1**
  - **Given** the Cloudinary SDK upload succeeds with a secure URL and a public ID
  - **When** `uploadImage` is called
  - **Then** it returns `success: true` with that URL and public ID
- **AC-ADMIN-009-2**
  - **Given** the Cloudinary SDK upload throws
  - **When** `uploadImage` is called
  - **Then** it returns `success: false` with the error "Error al subir la imagen"
- **AC-ADMIN-009-3**
  - **Given** the Cloudinary SDK delete throws
  - **When** `deleteImage` is called
  - **Then** it returns `success: false` and does not throw

### REQ-ADMIN-010 — Authorization of product actions

Every product server action that changes data (`createProductAction`, `updateProductAction`, `toggleProductAction`, `deleteProductAction`) first gets the current profile with `getCurrentProfile` ([AUTH.md](AUTH.md)). If there is no profile, or its `role` is not `ADMIN`, the action returns `{ success: false, error: "No autorizado" }` without reading or writing the database and without calling Cloudinary. The request proxy is not changed.

**Acceptance criteria**

- **AC-ADMIN-010-1**
  - **Given** no signed-in user (`getCurrentProfile` returns null)
  - **When** any of the four actions is called
  - **Then** it returns the error "No autorizado", and no Supabase query and no Cloudinary call is made
- **AC-ADMIN-010-2**
  - **Given** a signed-in user whose profile role is `USER`
  - **When** any of the four actions is called
  - **Then** it returns the error "No autorizado", and no Supabase query and no Cloudinary call is made
- **AC-ADMIN-010-3**
  - **Given** a signed-in user whose profile role is `ADMIN`
  - **When** any of the four actions is called with valid data
  - **Then** the authorization check passes and the action goes on

### REQ-ADMIN-011 — Product data validation

`createProductAction` and `updateProductAction` validate the submitted data on the server, after the authorization check and before any Cloudinary call or database write. Name and description are stored trimmed. The first rule that fails, in this order, makes the action return that error and change nothing:

| Rule | Error |
|---|---|
| The name, trimmed, is not empty | "El nombre es obligatorio" |
| The description, trimmed, is not empty | "La descripción es obligatoria" |
| The category is `ROMANTIC`, `SPECIAL_DATE` or `BIRTHDAY` | "La categoría no es válida" |
| The price is present, is a finite number, is 0 or more, and is a multiple of 100 | "El precio debe ser un número mayor o igual que 0 y múltiplo de 100" |
| On create, an image file with size greater than 0 is present | "La imagen es obligatoria" |
| The image file, if present, is at most 5 MB (5 × 1024 × 1024 bytes) | "La imagen no puede superar 5 MB" |

The forms also apply these rules in the browser: name, description and price are required, the price input has minimum 0 and step 100, the category is a select of the three values, and on create the image is required. A selected file larger than 5 MB is rejected as soon as it is selected: it is not kept, the preview does not change, and "La imagen no puede superar 5 MB" is shown below the image input.

To allow images up to 5 MB, the server actions body size limit (`serverActions.bodySizeLimit`, under the configuration key Next.js 16.1 uses for it) is set to `"6mb"` in `next.config.ts`, leaving room for the other form fields.

**Acceptance criteria**

- **AC-ADMIN-011-1**
  - **Given** an authorized admin
  - **When** create or update is called with a name of only spaces
  - **Then** it returns "El nombre es obligatorio" and makes no Cloudinary call and no database write
- **AC-ADMIN-011-2**
  - **Given** an authorized admin
  - **When** create or update is called with an empty description
  - **Then** it returns "La descripción es obligatoria" and changes nothing
- **AC-ADMIN-011-3**
  - **Given** an authorized admin
  - **When** create or update is called with category `OTHER`
  - **Then** it returns "La categoría no es válida" and changes nothing
- **AC-ADMIN-011-4**
  - **Given** an authorized admin
  - **When** create or update is called with each of the prices "" (empty), "abc", "-100" and "150"
  - **Then** each call returns "El precio debe ser un número mayor o igual que 0 y múltiplo de 100" and changes nothing, while the prices "0" and "1500" pass this rule
- **AC-ADMIN-011-5**
  - **Given** an authorized admin and otherwise valid data
  - **When** create is called with no image file
  - **Then** it returns "La imagen es obligatoria" and changes nothing
- **AC-ADMIN-011-6**
  - **Given** an authorized admin and otherwise valid data
  - **When** create or update is called with an image of 5 × 1024 × 1024 + 1 bytes
  - **Then** it returns "La imagen no puede superar 5 MB" and makes no Cloudinary call
- **AC-ADMIN-011-7**
  - **Given** valid data whose name and description have leading and trailing spaces
  - **When** create or update succeeds
  - **Then** the stored name and description are trimmed
- **AC-ADMIN-011-8**
  - **Given** the create modal or the edit form
  - **When** the admin selects an image larger than 5 MB
  - **Then** "La imagen no puede superar 5 MB" is shown below the image input, and the file is neither previewed nor submitted
- **AC-ADMIN-011-9**
  - **Given** the repository
  - **When** `next.config.ts` is inspected
  - **Then** it sets the server actions `bodySizeLimit` to `"6mb"`

### REQ-ADMIN-012 — Product list messages

The product list page shows a success message above the grid (or above the empty state) in these cases:
- "Producto creado" after a create from the modal (REQ-ADMIN-014);
- "Producto eliminado" when the page is opened with the query `?deleted=ok`.

Each message has a close button (×) that hides it.

**Acceptance criteria**

- **AC-ADMIN-012-1**
  - **Given** the product list
  - **When** it is opened with `?deleted=ok`
  - **Then** it shows "Producto eliminado" above the grid
- **AC-ADMIN-012-2**
  - **Given** a shown message
  - **When** the admin clicks its close button
  - **Then** the message is hidden

### REQ-ADMIN-013 — Shared product fields

The edit form and the create modal render the product fields through one shared component, `ProductFields` (`src/components/admin/ProductFields.tsx`), so both show the same fields, labels and browser rules (REQ-ADMIN-011):
- "Nombre del producto" (text);
- "Descripción" (textarea, 4 rows);
- "Imagen del producto" (file input accepting `image/*`, with a preview of the current or selected image);
- "Categoría" (select: "Romántico", "Fecha Especial", "Cumpleaños");
- "Precio (CUP)" (number).

The status banner, the submit and cancel buttons and the save logic stay outside the shared component.

**Acceptance criteria**

- **AC-ADMIN-013-1**
  - **Given** the edit form and the create modal
  - **When** each is rendered
  - **Then** both show the five labelled fields above, with the same input types and browser constraints (the image is required only on create)
- **AC-ADMIN-013-2**
  - **Given** either form
  - **When** the admin selects an image of 5 MB or less
  - **Then** the preview shows the selected image

### REQ-ADMIN-014 — Create product modal

The product list header holds a "Nuevo producto" button, and the empty state holds one too. It opens, over the list and without a page change, a modal dialog titled "Nuevo producto" with the shared fields (REQ-ADMIN-013), empty except the category, which starts at "Romántico". Its buttons are "Crear producto" ("Creando…" while saving) and "Cancelar".

- The modal closes with its close button (×), "Cancelar", the Escape key or a click on the backdrop. None of these close it while saving. Closing resets the form.
- Submitting calls `createProductAction` (REQ-ADMIN-015). On error, the modal stays open, keeps the entered values and shows the error message.
- On success, the modal closes, the list refreshes (the new product appears first) and the message "Producto creado" is shown (REQ-ADMIN-012).

The dialog has `role="dialog"`, `aria-modal="true"` and is labelled by its title.

**Acceptance criteria**

- **AC-ADMIN-014-1**
  - **Given** the product list, with or without products
  - **When** the admin clicks "Nuevo producto"
  - **Then** a dialog titled "Nuevo producto" opens with empty fields, category "Romántico", and the URL does not change
- **AC-ADMIN-014-2**
  - **Given** the open modal, not saving
  - **When** the admin clicks ×, "Cancelar" or the backdrop, or presses Escape
  - **Then** the modal closes, and when reopened its fields are empty
- **AC-ADMIN-014-3**
  - **Given** the modal while saving
  - **When** the admin tries any of the four ways to close it
  - **Then** it stays open, and the submit button reads "Creando…" and is disabled
- **AC-ADMIN-014-4**
  - **Given** the open modal with entered values
  - **When** `createProductAction` returns an error
  - **Then** the modal stays open with the values kept and shows the error message
- **AC-ADMIN-014-5**
  - **Given** the open modal with valid values
  - **When** `createProductAction` succeeds
  - **Then** the modal closes, the list data is refreshed and "Producto creado" is shown

### REQ-ADMIN-015 — Create product

The server action `createProductAction(formData)`, in this order:
1. checks authorization (REQ-ADMIN-010);
2. validates the data (REQ-ADMIN-011, image required);
3. uploads the image to the Cloudinary folder `destinos-unicos/gifts`. If the upload fails, it returns "Error al subir la imagen" and inserts nothing;
4. inserts a row into `gifts` with the trimmed `name` and `description`, `category`, `price`, `image_url` and `image_public_id` from the upload, and `is_active` set explicitly to `true`. If the insert fails, it deletes the uploaded image from Cloudinary and returns the database error message;
5. refreshes `/admin/products`, `/` and `/catalog` and returns a success.

**Acceptance criteria**

- **AC-ADMIN-015-1**
  - **Given** an authorized admin and valid data
  - **When** `createProductAction` runs and the upload returns URL `U` and public ID `P`
  - **Then** one row is inserted with the submitted fields, `image_url` `U`, `image_public_id` `P` and `is_active` true, the three paths are refreshed and the result is a success
- **AC-ADMIN-015-2**
  - **Given** valid data
  - **When** the image upload fails
  - **Then** no row is inserted and the result is an error with "Error al subir la imagen"
- **AC-ADMIN-015-3**
  - **Given** valid data whose image uploads with public ID `P`
  - **When** the insert fails
  - **Then** `P` is deleted from Cloudinary and the result is an error with the database message

### REQ-ADMIN-016 — Delete confirmation dialog

The "Eliminar" button of a card (REQ-ADMIN-005) and the "Eliminar producto" button of the edit page (REQ-ADMIN-006) open the same confirmation dialog:
- title "Eliminar producto";
- the text "¿Seguro que quieres eliminar "{name}"? Esta acción eliminará definitivamente el producto y su imagen. No se puede deshacer.";
- a red "Eliminar" button ("Eliminando…" while deleting) and a "Cancelar" button.

While deleting, both buttons are disabled and the dialog can't be closed. Otherwise it closes with "Cancelar", the Escape key or a click on the backdrop, and nothing is deleted. On error, it stays open and shows the error message. On success:
- from the edit page, the browser goes to `/admin/products?deleted=ok`;
- from a card, the list goes to the same URL, so the deleted product disappears and the message is shown (REQ-ADMIN-012).

The dialog has `role="alertdialog"`, `aria-modal="true"` and is labelled by its title.

**Acceptance criteria**

- **AC-ADMIN-016-1**
  - **Given** a product "Caja sorpresa"
  - **When** the admin clicks its "Eliminar" (card) or "Eliminar producto" (edit page) button
  - **Then** the dialog opens with the title "Eliminar producto", the text naming "Caja sorpresa" and the permanent-deletion warning, and the buttons "Eliminar" and "Cancelar"
- **AC-ADMIN-016-2**
  - **Given** the open dialog, not deleting
  - **When** the admin clicks "Cancelar" or the backdrop, or presses Escape
  - **Then** the dialog closes and `deleteProductAction` is not called
- **AC-ADMIN-016-3**
  - **Given** the open dialog
  - **When** the admin clicks "Eliminar" and the action is running
  - **Then** both buttons are disabled, "Eliminar" reads "Eliminando…", and the dialog can't be closed
- **AC-ADMIN-016-4**
  - **Given** the open dialog
  - **When** `deleteProductAction` returns an error
  - **Then** the dialog stays open and shows the error message
- **AC-ADMIN-016-5**
  - **Given** the open dialog
  - **When** `deleteProductAction` succeeds
  - **Then** the browser goes to `/admin/products?deleted=ok`

### REQ-ADMIN-017 — Delete product

The server action `deleteProductAction(id)` permanently deletes a product, in this order:
1. checks authorization (REQ-ADMIN-010);
2. reads the product's `image_url` and `image_public_id`. If there is no such product, it returns "El producto no existe";
3. deletes the row. If that fails, it returns the database error message, and the image is not touched. If the delete returns no error but removes no row (the product was removed in the meantime, or the database's access rules block the delete), it is also a failure: the image is not touched, nothing is refreshed, and it returns the error "No se pudo eliminar el producto";
4. after the row is deleted:
   - if `image_public_id` is not NULL, it deletes that image from Cloudinary. If that fails, the failure is logged on the server;
   - if `image_public_id` is NULL but `image_url` is not, the image is left in place and a warning is logged on the server;
   - if both are NULL, there is no image to remove;
5. refreshes `/admin/products`, `/` and `/catalog`.

Once the row is deleted, the result is `{ success: true }` in every case: what happens to the image is never reported to the admin. Before that, a failure returns `{ success: false, error }`.

**Acceptance criteria**

- **AC-ADMIN-017-1**
  - **Given** an authorized admin and a product with `image_public_id` `P`
  - **When** `deleteProductAction` runs and both deletes succeed
  - **Then** the row is deleted first, then `P` is deleted from Cloudinary, the three paths are refreshed and the result is a success
- **AC-ADMIN-017-2**
  - **Given** a product with `image_public_id` `P`
  - **When** the row delete fails
  - **Then** no Cloudinary delete is made and the result is an error with the database message
- **AC-ADMIN-017-3**
  - **Given** a product with `image_public_id` `P`
  - **When** the row is deleted and the Cloudinary delete fails
  - **Then** the failure is logged on the server and the result is a plain success, with no text about the image
- **AC-ADMIN-017-4**
  - **Given** a product with `image_public_id` NULL and an `image_url`
  - **When** `deleteProductAction` runs
  - **Then** the row is deleted, no Cloudinary delete is made, a warning is logged on the server, and the result is a plain success
- **AC-ADMIN-017-5**
  - **Given** a product with no image (`image_url` and `image_public_id` NULL)
  - **When** `deleteProductAction` runs
  - **Then** the row is deleted, no Cloudinary call is made, and the result is a plain success
- **AC-ADMIN-017-6**
  - **Given** an id with no product
  - **When** `deleteProductAction` runs
  - **Then** it returns the error "El producto no existe" and makes no delete
- **AC-ADMIN-017-7**
  - **Given** a product with `image_public_id` `P`
  - **When** the row delete returns no error but removes no row
  - **Then** no Cloudinary call is made, no path is refreshed, and the result is an error with "No se pudo eliminar el producto"

### REQ-ADMIN-018 — Admin pages kept out of search results

The admin layout (`src/app/(admin)/admin/layout.tsx`) exports `metadata` with `robots: { index: false }`, so every `/admin` page carries a `robots` meta tag with `noindex` and search engines do not list it. `robots.txt` also asks crawlers not to visit `/admin` (REQ-CORE-006 in [CORE.md](CORE.md)).

**Acceptance criteria**

- **AC-ADMIN-018-1**
  - **Given** an authenticated admin on any `/admin` page
  - **When** its HTML `<head>` is inspected
  - **Then** it has a `<meta name="robots">` whose content includes `noindex`

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-ADMIN-1 | Existing behaviour | Done | REQ-ADMIN-001, REQ-ADMIN-002, REQ-ADMIN-003, REQ-ADMIN-004, REQ-ADMIN-005, REQ-ADMIN-006, REQ-ADMIN-007, REQ-ADMIN-008, REQ-ADMIN-009 |
| PH-ADMIN-2 | Product create and delete | Done | REQ-ADMIN-004, REQ-ADMIN-005, REQ-ADMIN-006, REQ-ADMIN-007, REQ-ADMIN-008, REQ-ADMIN-010, REQ-ADMIN-011, REQ-ADMIN-012, REQ-ADMIN-013, REQ-ADMIN-014, REQ-ADMIN-015, REQ-ADMIN-016, REQ-ADMIN-017, REQ-AUTH-001 |
| PH-ADMIN-3 | App test suite | Planned | REQ-ADMIN-004, REQ-ADMIN-005, REQ-ADMIN-006, REQ-ADMIN-007, REQ-ADMIN-008, REQ-ADMIN-010, REQ-ADMIN-011, REQ-ADMIN-012, REQ-ADMIN-013, REQ-ADMIN-014, REQ-ADMIN-015, REQ-ADMIN-016, REQ-ADMIN-017, REQ-AUTH-001 |

PH-ADMIN-1 records the behaviour extracted from the existing code (AGENTS.md §10.4). The requirements shown above are the target state: REQ-ADMIN-004 to REQ-ADMIN-008 include the changes PH-ADMIN-2 makes to them, namely:
- the "Nuevo producto" button and list messages (004);
- the card's delete button (005);
- the shared fields and the danger zone (006);
- authorization, validation, `image_public_id` and cleanup of the old image (007);
- authorization (008).

PH-ADMIN-2 also changes the environment variables the Supabase clients read to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (REQ-AUTH-001 in [AUTH.md](AUTH.md)), so the app connects with the names the project's `.env` defines.

PH-ADMIN-2 starts after PH-DB-1 ([DATABASE.md](DATABASE.md)) is closed. It installs no dependency and adds no automated tests (DEV-003): the Reviewer checks its code against the acceptance criteria by reading it, and at its STOP 2 the user confirms that the migration of REQ-DB-003 is applied to the production project and that one real create and one real delete worked. At the close of PH-ADMIN-2 (2027-01-01) the user waived the real create and delete check: their local network could not reach Supabase or Cloudinary. The migration of REQ-DB-003 was already applied ([DATABASE.md](DATABASE.md)).

PH-ADMIN-3 sets up the app test suite (Vitest, see Testing in [CONVENTIONS.md](CONVENTIONS.md)) and adds the automated tests of the acceptance criteria of the requirements PH-ADMIN-2 covers, including REQ-AUTH-001. It changes no app behaviour. It is a separate future task, started only when the user decides to install the test dependencies.

REQ-ADMIN-018 is implemented in PH-CORE-3 ([CORE.md](CORE.md)), task `feat/seo`.
