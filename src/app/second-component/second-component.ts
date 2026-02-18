import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
export interface User{
  username: string;
  password: string;
}
export interface Person{
  firstName: string
}


@Component({
  selector: 'app-second-component',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CommonModule],
  templateUrl: './second-component.html',
  styleUrl: './second-component.css'
})
export class SecondComponent implements OnInit {

  user: User = {
    username: '',
    password: ''
  }
  person: Person = {
    firstName: ''
  };

  constructor() {
    this.user ={} as User;
    this.person = {} as Person;
   }

  ngOnInit(): void {
    // Initialization logic can go here
    console.log('SecondComponent initialized');
  }

  myform = new FormGroup({
    username: new FormControl(this.user.username,[
      Validators.required, 
      Validators.minLength(6),
      Validators.maxLength(40)]),
    password: new FormControl(''),

  });
  get username() {
    return this.myform.get('username');
  } 

  onSubmit() {
    console.warn(this.myform.value);
  }


  /*
  // Create a reactive form
  userForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    age: new FormControl('', [Validators.required, Validators.min(18)])
  });

  submittedData: any = null;

  // Handle form submission
  onSubmit() {
    if (this.userForm.valid) {
      this.submittedData = this.userForm.value;
      console.log('Form Data:', this.userForm.value);
      alert('Form submitted successfully!');
    } else {
      alert('Please fill all required fields correctly!');
    }
  }

  // Reset form
  resetForm() {
    this.userForm.reset();
    this.submittedData = null;
  }

  // Getter methods for easy access in template
  get name() { return this.userForm.get('name'); }
  get email() { return this.userForm.get('email'); }
  get age() { return this.userForm.get('age'); }

  */
}
