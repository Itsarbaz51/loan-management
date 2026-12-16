
export const buildCustomerFormData = (payload) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (key === "documents") {
      Object.entries(value || {}).forEach(([documentKey, files]) => {
        if (Array.isArray(files)) {
          files.forEach((file) => {
            if (file instanceof File) {
              formData.append(documentKey, file);
            }
          });
        } else if (files instanceof File) {
          formData.append(documentKey, files);
        }
      });

      return;
    }

    if (value !== null && value !== undefined) {
      formData.append(key, String(value));
    }
  });

  return formData;
};
