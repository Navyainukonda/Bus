import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Master } from './service/master';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,FormsModule,RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
loginObj: any={
  userName:'',
  password:''
}



  //protected readonly title = signal('BusBooking');
  title = 'bus-booking-angular-18';
  isLoginForm: boolean = true;

  masterSrv = inject(Master)
  loggedUserData:any=null;
  registerObj: any = {
    "userId": 0,
    "userName": "",
    "emailId": "",
    "fullName": "",
    "role": "",
    "createdDate":  new Date(),
    "password": "",
    "projectName": "",
    "refreshToken": "",
    "refreshTokenExpiryTime": new Date()
  }

  constructor() {
    const localUser=   localStorage.getItem('redBusUser');
    if(localUser != null) {
      this.loggedUserData = JSON.parse(localUser);
    }
  }

  openModel() {
    const model = document.getElementById("myModal");
    if(model != null) {
      model.style.display = 'block'
    }
  }
  closeModel() {
    const model = document.getElementById("myModal");
    if(model != null) {
      model.style.display = 'none'
    }
  }
  // onRegister() {
  //   this.masterSrv.onRegisterUser(this.registerObj).subscribe((res:any)=> {
  //     alert("User Registed Success");
  //     localStorage.setItem('redBusUser', JSON.stringify(res.data))
  //     this.loggedUserData =  res.data;
  //     this.closeModel()
  //   },error=>{
  //     alert(JSON.stringify(error))
  //   })
  // }

  // logoff() {
  //   localStorage.removeItem('redBusUser')
  //   this.loggedUserData = undefined;
  // }

  onRegister() {
    this.masterSrv.onRegisterUser(this.registerObj).subscribe({
        next: (res:any) => {
            if (res.result) { // Assuming 'res.result' indicates success
                // 1. SUCCESS: Save user data
                localStorage.setItem('redBusUser', JSON.stringify(res.data));
                
                // 2. CRITICAL FIX: Set loggedUserData property
                this.loggedUserData = res.data;
                
                // 3. Close the modal after state update
                this.closeModel(); 
                
                alert("User Registered Successfully!");

            } else {
                alert(res.message || "Registration Failed.");
            }
        },
        error: (error) => {
            // IMPROVEMENT: Use the actual error message
            console.error('Registration Error:', error);
            alert("Registration Failed: " + (error.error?.message || "Server Error"));
        }
    });
  }

  logoff() {
    localStorage.removeItem('redBusUser');
    // CRITICAL FIX: Set the property to null to hide the user UI
    this.loggedUserData = null; 
  }

  // NOTE: You also need to implement onSignIn()
  onSignIn(){
    // Implement your login logic here. After successful login:
    // localStorage.setItem('redBusUser', JSON.stringify(res.data));
    // this.loggedUserData = res.data;
    // this.closeModel();
    // For now, let's just assume a dummy success to test the UI:
   // alert("Login logic not implemented yet. Assuming success.");
    this.loggedUserData = { userName: 'TestUser' }; // Dummy data
    this.closeModel();
  }

  
}
