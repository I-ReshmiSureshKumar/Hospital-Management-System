export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone);
};

export const validateAadhaar = (aadhaar: string): boolean => {
  const aadhaarRegex = /^\d{12}$/;
  return aadhaarRegex.test(aadhaar);
};

export const validatePinCode = (pinCode: string): boolean => {
  const pinCodeRegex = /^\d{6}$/;
  return pinCodeRegex.test(pinCode);
};

export const calculateAge = (dateOfBirth: string): number => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validatePatientForm = (formData: any): { isValid: boolean; errors: any } => {
  const errors: any = {};
  
  if (!validateRequired(formData.salutation)) {
    errors.salutation = 'Salutation is required';
  }
  
  if (!validateRequired(formData.name)) {
    errors.name = 'Name is required';
  }
  
  if (!validateRequired(formData.gender)) {
    errors.gender = 'Gender is required';
  }
  
  if (!validateRequired(formData.age) || formData.age <= 0) {
    errors.age = 'Valid age is required';
  }
  
  if (!validateRequired(formData.address)) {
    errors.address = 'Address is required';
  }
  
  if (!validateRequired(formData.state)) {
    errors.state = 'State is required';
  }
  
  if (!validatePinCode(formData.pinCode)) {
    errors.pinCode = 'PIN code must be 6 digits';
  }
  
  if (!validatePhone(formData.contactNumber)) {
    errors.contactNumber = 'Contact number must be 10 digits';
  }
  
  if (formData.email && !validateEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }
  
  if (formData.aadhaarNumber && !validateAadhaar(formData.aadhaarNumber)) {
    errors.aadhaarNumber = 'Aadhaar number must be 12 digits';
  }
  
  if (formData.alternateNumber && !validatePhone(formData.alternateNumber)) {
    errors.alternateNumber = 'Alternate number must be 10 digits';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
