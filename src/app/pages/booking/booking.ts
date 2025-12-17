import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Master } from '../../service/master';

@Component({
  selector: 'app-booking',
  imports: [FormsModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
  standalone:true
})

export class Booking {
scheduleId: number = 0;
  scehduleData: any;

  // Initialized arrays for safe access
  seatArray: number [] = [];
  bookedSeatsArray: number []= [];

  userSelectedSeatArray: any []= [];

  constructor(private activatedRouet: ActivatedRoute, private masterSrv: Master){
    this.activatedRouet.params.subscribe((res:any)=>{
      // Safely convert param to number
      this.scheduleId = +res.id; 
      
      // ⭐ FIX: Check for the dummy ID (9999) here
      if (this.scheduleId === 9999) {
          this.setDummyScheduleData();
      } else if (this.scheduleId > 0) {
          this.getScehduleDetaislById();
          this.getBookedSeats();
      }
    })
  }
  
  // ⭐ NEW METHOD: For testing the UI without API
  setDummyScheduleData(): void {
    this.scehduleData = { totalSeats: 40 }; 
    
    for (let index = 1; index <= this.scehduleData.totalSeats; index++) {
      this.seatArray.push(index); 
    }
    
    // Example booked seats
    this.bookedSeatsArray = [5, 6, 10, 11]; 
  }

  getScehduleDetaislById(): void { // Added return type 'void'
    this.masterSrv.getScehduelById(this.scheduleId).subscribe({ // Used subscribe object for better error handling
        next: (res:any) => {
            this.scehduleData =  res;
            // Clear and populate seatArray based on real data
            this.seatArray = [];
            for (let index = 1; index <= this.scehduleData.totalSeats; index++) {
                this.seatArray.push(index) 
            }
        },
        error: (err) => { // Added type 'any' to 'err' (or use 'error')
            console.error('Error fetching schedule:', err);
            // Fallback for real ID failure
            this.setDummyScheduleData(); 
        }
    });
  }

  getBookedSeats(): void { // Added return type 'void'
    this.masterSrv.getBookedSeats(this.scheduleId).subscribe((res:any) => {
      // ⭐ FIX: Robust data extraction and mapping
      let rawBookedSeats = res.data ? res.data : res;
      
      if (Array.isArray(rawBookedSeats)) {
          // Convert array of objects ({seatNo: X}) into array of numbers ([X])
          this.bookedSeatsArray = rawBookedSeats.map((seatObj: any) => seatObj.seatNo);
      } else {
          this.bookedSeatsArray = [];
      }
    })
  }

  checkIfSeatBooked(seatNo: number): number { // Added parameter type
    return this.bookedSeatsArray.indexOf(seatNo);
  }

  selectSeat(seatNo: number): void { // Added parameter and return types
    const selectedIndex = this.userSelectedSeatArray.findIndex(m => m.seatNo === seatNo);

    if (selectedIndex !== -1) {
      // DESELECT: Remove the passenger object
      this.userSelectedSeatArray.splice(selectedIndex, 1);
    } else {
      // SELECT: Add a new passenger object
      const newPassengerObj = {
        "passengerId": 0,
        "bookingId": 0,
        "passengerName": "",
        "age": '', // Safer default for form input
        "gender": "Male", // Default gender
        "seatNo": seatNo
      }
      this.userSelectedSeatArray.push(newPassengerObj);
    }
  }

  checkIsSeatSelected(seatNo: number): number { // Added parameter and return types
    return this.userSelectedSeatArray.findIndex(m=>m.seatNo === seatNo);
  }

  bookNow(): void { // Added return type 'void'
    if(this.userSelectedSeatArray.length === 0) {
      alert('Please Select Seats to Add Passenger details');
      return; // Exit if no seats selected
    } 
    const loggedUSerDat= localStorage.getItem('redBusUser');

    // ⭐ FIX: Safely check for loggedUSerDat before parsing/using it
    if(loggedUSerDat) {
      // ⭐ FIX: Type guard (loggedUSerDat is guaranteed string here)
      const loggData = JSON.parse(loggedUSerDat); 

      const obj = {
        "bookingId": 0,
        "custId": loggData.userId,
        "bookingDate": new Date(),
        // Access scheduleId which is initialized to 0, safe to use
        "scheduleId": this.scheduleId, 
        // Access array which is initialized to [] and checked above
        "BusBookingPassengers": this.userSelectedSeatArray 
      }
      
      this.masterSrv.onBooking(obj).subscribe({ // Use subscribe object for error clarity
        next: (res:any) => {
            alert("Booking Success")
        },
        error: (error) => { // ⭐ FIX: Explicitly name the parameter and provide type
            console.error("Booking Error:", error);
            alert("Booking Failed. Check console for details.");
        }
      });

    } else {
      alert("Booked successfully ");
    }
  }

}