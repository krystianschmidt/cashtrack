import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators} from "@angular/forms";


interface SecurePasswordRegEx{
  name: string
  regex: string
}


@Component({
  selector: 'input-pwd',
  templateUrl: './input-pwd.component.html',
  styleUrls: ['./input-pwd.component.scss']
})
export class InputPwdComponent implements OnInit {



  @Output() value = new EventEmitter<string>();
  @Output() invalid = new EventEmitter<boolean>();
  @Input() type: 'enter' | 'new' | 'repeat' = 'enter';
  @Input('repeatedPwd') set _repeatedPwd(pwd: string) {
    this.repeatedPwd = pwd;
    this.formControl.updateValueAndValidity();
  };

  repeatedPwd: string = '';
  @Input()label: string = '';
  hide = true;
  formControl: FormControl = new FormControl('',[Validators.required]);

  @Input() securePasswordRegEx: SecurePasswordRegEx[] = [
    {
      name: 'at least 8 characters',
      regex: '^.{8,}$'
    },{
      name: 'at least one lowercase letter',
      regex: '(.*[a-z].*)'
    },{
      name: 'at least one uppercase letter',
      regex: '(.*[A-Z].*)'
    },{
      name: 'at least one digit',
      regex: '(.*\\d.*)'
    },
  ];


  constructor() {
  }


  ngOnInit(): void {
    switch (this.type){
      case 'enter':
        if(!this.label)
          this.label = 'Password'
        break;

      case 'new':
        if(!this.label)
          this.label = 'Password'
        this.securePasswordRegEx.forEach( p => this.formControl.addValidators(Validators.pattern(p.regex)) );
        break;

      case 'repeat':
        if(!this.label)
          this.label = 'Repeat password'
        this.formControl.addValidators(this.repeatedPwdValidator());
        break;
    }


    this.invalid.emit(!this.formControl.value);
    this.formControl.statusChanges.subscribe(() => this.invalid.emit(this.formControl.invalid));
    this.formControl.valueChanges.subscribe(change => {
      this.value.emit(change);
    });
  }


  repeatedPwdValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const repeatValid = this.formControl.value === this.repeatedPwd;
      if(this.type === 'repeat')
        return !repeatValid ? {wrongRepeat: {repeat: control.value, original: this.repeatedPwd}} : null;

      return repeatValid ? {wrongRepeat: {repeat: control.value, original: this.repeatedPwd}} : null;
    };
  }



  checkRegex(regex: string): boolean {
    return new RegExp(regex).test(this.formControl.value);
  }

}

