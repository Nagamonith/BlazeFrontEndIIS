import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { CoolSessionStorage } from '@angular-cool/storage';
import { ConfigService } from '../../../app/services/config.service';
import { LoginAlertDialogComponent } from '../../../app/shared/dialogs/login-alert-dialog/login-alert-dialog.component';
import { MatDialog } from '@angular/material/dialog';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  username: string = '';
  password: string = '';
  message: string = '';

  private apiBaseUrl: any;

  ngOnInit() {
    this.apiBaseUrl = this.configService.apiBaseUrl;
  }

  constructor(private http: HttpClient, private router: Router, private sessionStorage: CoolSessionStorage, private configService: ConfigService, private dialog: MatDialog) {}

  onSubmit() {
     this.apiBaseUrl = JSON.parse(sessionStorage.getItem('config') || '{}').url;
    const payload = {
      username: this.username,
      password: this.password
    };

    this.http.post(`${this.apiBaseUrl}/api/Auth/user-login`, payload, { responseType: 'text' })
      .subscribe({
        next: (response) => {
        //   this.message = response;
        //   alert('Login Successful');
        //   localStorage.setItem('isLoggedIn', 'true'); // <-- Set login flag
        //   this.router.navigate(['/assets']);
        // },
        // error: (error) => {
        //   if (error.status === 401) {
        //     this.message = 'Invalid username or password.';
        //   } else {
        //     this.message = 'Login failed. Try again later.';
        //   }
        this.message = response;
      // Use dialog instead of browser alert
      this.dialog.open(LoginAlertDialogComponent, {
        width: '420px',
        data: {
          title: 'Login Successful',
          message: 'You have been successfully logged in.'
        }
      });

      localStorage.setItem('isLoggedIn', 'true');
      
       this.http.post(`${this.apiBaseUrl}/api/gantt/sync-from-mysql`, {}).subscribe({
          next: () => {
            console.log('Gantt sync completed.');
            // Optionally notify user or silently ignore
          },
          error: (err) => {
            console.error('Gantt sync failed:', err);
            // Optionally handle or silently ignore
          }
        });

      this.router.navigate(['/assets/pre-dashboard']);
    },
    error: (error) => {
      let errorMsg = '';

      if (error.status === 401) {
        errorMsg = 'Invalid username or password.';
      } else {
        errorMsg = 'Login failed. Try again later.';
      }

      this.message = errorMsg;

        }
      });
  }
}
