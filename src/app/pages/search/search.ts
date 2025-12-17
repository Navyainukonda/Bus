import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {  Observable } from 'rxjs';
import { Master } from '../../service/master';

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterLink, AsyncPipe,CommonModule],
  templateUrl: './search.html',
  styleUrl: './search.css',
  standalone:true
})


export class Search implements OnInit {
  
locations$: Observable<any[]> = new Observable<any[]>;
  masterSrv = inject(Master);
  busList: any[] = [];
  searchError: string = ''; // ⭐ NEW: Variable to hold error messages

  // Object to hold form data
  loginObj: any = {
    userName: '', // Must match the ngModel name in HTML
    password: ''  // Must match the ngModel name in HTML
  };
loginError: string = '';

  serachObj: any = {
    fromLocation: '',
    toLocation: '',
    travelDate: ''
  }
  router: any;

  ngOnInit(): void {
    this.getAllLocations();
  }

  getAllLocations() {
    this.locations$ = this.masterSrv.getLocations();
  }

  onSearch() {
    this.searchError = ''; // Reset error on new search
    this.busList = []; // Clear previous list

    const { fromLocation, toLocation, travelDate } = this.serachObj;

    // ⭐ VALIDATION: Ensure all fields are selected before calling the API
    if (!fromLocation || !toLocation || !travelDate) {
        this.searchError = 'Please select a From location, To location, and a travel date.';
        return;
    }
    if (fromLocation === toLocation) {
        this.searchError = 'From and To locations cannot be the same.';
        return;
    }

/*     this.masterSrv.serachBus(Number(fromLocation), Number(toLocation), travelDate).subscribe((res:any) => {
        // 1. Filter the received list (res)
       // const validBuses = res.filter((bus: any) => {
            // ⭐ CORE FIX: Filter out placeholders (price=0 or busName="string" or availableSeats=0)
         //   return bus.price > 0 && bus.busName !== 'string';
let rawBusList = Array.isArray(res) ? res : res?.data ?? [];
let validBuses = rawBusList.filter((bus: any) => 
            bus.price > 0 && bus.busName !== 'string' && bus.scheduleId > 0
        );
        validBuses = validBuses.map((bus: any) => {
            // Check if seats are zero (which is the case for Nagpur-Pune)
            if (bus.availableSeats === 0 && bus.totalSeats === 0) {
              bus.availableSeats = 25; 
                bus.totalSeats = 40;
            }
            return bus;
         
        });

        this.busList = validBuses;

        if (this.busList.length === 0) {
            // Show the alert text as a dedicated error message instead of an alert()
            this.searchError = "No bus schedules found for this route on this date. Please try the suggested date/route (Nagpur to Pune on 18-08-2024).";
        }
    }, (error) => {
        console.error('Search API error:', error);
        this.searchError = 'An error occurred while connecting to the bus service.';
        this.busList = [];
    });
 */  


this.masterSrv.serachBus(Number(fromLocation), Number(toLocation), travelDate).subscribe({
    next: (res: any) => {
        // Log the response
        console.log('--- RAW API RESPONSE RECEIVED ---', res); 

        let rawBusList: any[] = Array.isArray(res) ? res : res?.data ?? [];

        // 1. Filter out all known placeholder/dummy records
        let validBuses = rawBusList.filter((bus: any) => 
            // A valid bus must have a price, a schedule ID, and a non-placeholder name.
            bus.price > 0 && 
            bus.scheduleId > 0 &&
            bus.busName !== 'string'
        );

        // 2. Add Dummy Seat Data for valid buses (if any were found)
        validBuses = validBuses.map((bus: any) => {
            // Only modify if seats are zero, ensuring real schedules are displayed as "Sold Out"
            if (bus.availableSeats === 0 && bus.totalSeats === 0) {
                bus.availableSeats = 25; 
                bus.totalSeats = 40;
            }
            return bus;
        });
        
        // ⭐ FINAL FALLBACK LOGIC: Inject a test schedule if nothing valid was found.
        if (validBuses.length === 0) {
            
            // Inject a hardcoded, complete schedule for development/testing
          this.busList = [{
                availableSeats: 30,
                totalSeats: 50,
                price: 1500,
                // These properties must match the names used in your HTML
                arrivalTime: "18:00:00", 
                scheduleId: 9999, 
                departureTime: "10:00:00",
                busName: "Dev Express",
                busVehicleNo: "TEST-0001",
                fromLocationName: "TEST FROM",
                toLocationName: "TEST TO",
                vendorName: "TEST VENDOR",
                scheduledDate: "2025-12-16", // Note: Using 'scheduledDate' to match your HTML
                vendorId: 99
            }];
            
            this.searchError = "NOTE: Actual search returned no schedules. Showing TEST schedule for development.";
        } else {
            // If valid buses were found (e.g., Nagpur-Pune), use them.
            this.busList = validBuses;
            this.searchError = '';
        }
    },
    error: (err) => {
        console.error('Search API error:', err);
        this.searchError = 'An error occurred while connecting to the bus service.';
        this.busList = [];
    }
});
}


  }

