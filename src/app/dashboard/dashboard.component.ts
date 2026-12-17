import { Component } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts'; 

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [BaseChartDirective],
  template: `
    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; padding: 20px;">
      
      <!-- Gráfico de Barras -->
      <div style="background: #fff; padding: 16px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.08);">
        <h3>Volume de Disputas por Mês</h3>
        <canvas baseChart
          [data]="barChartData"
          [options]="barChartOptions"
          type="bar">
        </canvas>
      </div>

      <!-- Gráfico de Rosca (Donut) -->
      <div style="background: #fff; padding: 16px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.08);">
        <h3>Status das Disputas</h3>
        <canvas baseChart
          [data]="doughnutChartData"
          [options]="doughnutChartOptions"
          type="doughnut">
        </canvas>
      </div>

    </div>
  `,
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  // 1. Configuração do Gráfico de Barras
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      legend: { display: false }
    }
  };

  barChartData: ChartData<'bar'> = {
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    datasets: [
      {
        data: Array.of(12, 19, 8, 15, 22, 30),
        label: 'Disputas',
        backgroundColor: '#3b82f6',
        borderRadius: 6
      }
    ]
  };

  // 2. Configuração do Gráfico de Rosca
  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' }
    }
  };

  doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Aberto', 'Fechado'],
    datasets: [
      {
        data: Array.of(45, 25),
        backgroundColor: ['#f59e0b', '#10b981'],
        hoverOffset: 4
      }
    ]
  };
}
