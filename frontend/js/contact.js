// contact.js — Handles contact form submission (simulated)

function submitForm() {
  const fname   = document.getElementById('fname');
  const email   = document.getElementById('email');
  const message = document.getElementById('message');
  const success = document.getElementById('formSuccess');

  // Basic validation
  if (!fname || fname.value.trim() === '') {
    alert('Please enter your first name.');
    return;
  }

  if (!email || email.value.trim() === '' || !email.value.includes('@')) {
    alert('Please enter a valid email address.');
    return;
  }

  if (!message || message.value.trim() === '') {
    alert('Please write a message before submitting.');
    return;
  }

  // Show success message (in a real project, you would send this to a server)
  if (success) {
    success.classList.add('visible');
  }

  // Reset form fields
  ['fname', 'lname', 'email', 'message'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  const subject = document.getElementById('subject');
  if (subject) subject.selectedIndex = 0;
}