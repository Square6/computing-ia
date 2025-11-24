/* Reset default browser styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

/* General body styling */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f0f2f5;
    color: #333;
    line-height: 1.6;
}

/* Navigation Bar Styling */
.navbar {
    background-color: #2c3e50;
    color: white;
    padding: 15px 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.navbar h1 {
    font-size: 28px;
}

/* Navigation list styling */
.navbar ul {
    list-style: none;
    display: flex;
    gap: 30px;
}

/* Navigation links styling */
.navbar a {
    color: white;
    text-decoration: none;
    font-size: 16px;
    transition: color 0.3s ease;
}

/* Navigation link hover effect */
.navbar a:hover {
    color: #3498db;
}

/* Main content container */
main {
    max-width: 1200px;
    margin: 30px auto;
    padding: 0 20px;
}

/* Section styling - containers for content */
.section {
    background: white;
    padding: 40px;
    margin: 20px 0;
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.section h2 {
    margin-bottom: 20px;
    color: #2c3e50;
    border-bottom: 3px solid #3498db;
    padding-bottom: 10px;
}

/* Grid layout for apartment cards - responsive design */
.apartment-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 25px;
    margin: 30px 0;
}

/* Individual apartment card styling */
.apartment-card {
    background: linear-gradient(135deg, #ecf0f1 0%, #bdc3c7 100%);
    padding: 25px;
    border-radius: 8px;
    border-left: 5px solid #3498db;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

/* Apartment card hover effect */
.apartment-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.apartment-card h3 {
    color: #2c3e50;
    margin-bottom: 15px;
    font-size: 18px;
}

.apartment-card p {
    margin: 8px 0;
    font-size: 14px;
    color: #555;
}

.apartment-card .details {
    display: flex;
    justify-content: space-between;
    margin: 15px 0;
    font-weight: bold;
}

/* Button styling */
.btn {
    background-color: #3498db;
    color: white;
    padding: 12px 25px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    transition: background-color 0.3s ease;
    margin: 5px 5px 5px 0;
}

/* Primary button variant */
.btn-primary {
    background-color: #3498db;
}

.btn-primary:hover {
    background-color: #2980b9;
}

/* Delete button styling */
.btn-delete {
    background-color: #e74c3c;
}

.btn-delete:hover {
    background-color: #c0392b;
}

/* Edit button styling */
.btn-edit {
    background-color: #27ae60;
}

.btn-edit:hover {
    background-color: #229954;
}

/* Modal/Form styling */
.modal {
    display: flex;
    position: fixed;
    z-index: 1;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.4);
    align-items: center;
    justify-content: center;
}

.modal.hidden {
    display: none;
}

.modal-content {
    background-color: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    width: 90%;
    max-width: 500px;
}

.close {
    color: #aaa;
    float: right;
    font-size: 28px;
    font-weight: bold;
    cursor: pointer;
}

.close:hover {
    color: black;
}

/* Form styling */
form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

/* Input and textarea styling */
input,
textarea {
    padding: 12px;
    border: 1px solid #bdc3c7;
    border-radius: 5px;
    font-size: 14px;
    font-family: Arial, sans-serif;
}

/* Input focus effect - highlights when user clicks */
input:focus,
textarea:focus {
    outline: none;
    border-color: #3498db;
    box-shadow: 0 0 8px rgba(52, 152, 219, 0.4);
}

/* Hidden class utility */
.hidden {
    display: none !important;
}

/* Footer styling */
.footer {
    background-color: #2c3e50;
    color: white;
    text-align: center;
    padding: 20px;
    margin-top: 50px;
}

/* Responsive design for smaller screens */
@media (max-width: 768px) {
    .navbar {
        flex-direction: column;
        gap: 15px;
    }

    .navbar ul {
        gap: 15px;
    }

    .apartment-grid {
        grid-template-columns: 1fr;
    }
}