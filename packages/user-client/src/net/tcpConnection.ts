// src/net/tcpConnection.ts

import * as net from 'net';
import { EventEmitter } from 'events';
import type { AnyMessage } from '@p2pod/shared';
import { MessageFramer } from './messageFramer';

export class ManagedConnection extends EventEmitter {
  private socket: net.Socket;
  private framer: MessageFramer;

  constructor(socket: net.Socket) {
    super();
    this.socket = socket;
    this.framer = new MessageFramer();

    this.socket.on('data', (chunk) => this.framer.feed(chunk));
    this.socket.on('close', () => this.emit('close'));
    this.socket.on('error', (err) => this.emit('error', err));

    this.framer.on('message', (msg: AnyMessage) => this.emit('message', msg));
    this.framer.on('error', (err) => this.emit('error', err));
  }

  send(msg: AnyMessage) {
    const buf = this.framer.encode(msg);
    this.socket.write(buf);
  }

  close() {
    this.socket.end();
    this.socket.destroy();
  }
}

export class TcpConnectionManager {
  private server: net.Server | null = null;

  /** Mulai mendengarkan; resolve dengan port aktual yang di-bind. */
  async listen(port: number, onConnection: (conn: ManagedConnection) => void): Promise<number> {
    if (this.server) {
      await this.closeServer();
    }

    return new Promise((resolve, reject) => {
      const server = net.createServer((socket) => {
        const conn = new ManagedConnection(socket);
        onConnection(conn);
      });
      this.server = server;

      server.once('error', (err) => {
        if (this.server === server) {
          this.server = null;
        }
        try {
          server.close();
        } catch {
          // abaikan
        }
        reject(err);
      });
      server.listen(port, () => {
        const address = server.address();
        resolve(typeof address === 'object' && address ? address.port : port);
      });
    });
  }

  closeServer(): Promise<void> {
    const server = this.server;
    this.server = null;
    if (!server) return Promise.resolve();

    return new Promise((resolve) => {
      let finished = false;
      const finish = (): void => {
        if (finished) return;
        finished = true;
        resolve();
      };

      server.close(() => finish());
      const closeAll = (server as unknown as { closeAllConnections?: () => void }).closeAllConnections;
      if (typeof closeAll === 'function') {
        closeAll.call(server);
      }
      const timer = setTimeout(finish, 1000);
      timer.unref();
    });
  }

  connect(host: string, port: number): Promise<ManagedConnection> {
    return new Promise((resolve, reject) => {
      const socket = net.createConnection(port, host, () => {
        const conn = new ManagedConnection(socket);
        resolve(conn);
      });

      socket.on('error', (err) => {
        reject(err);
      });
    });
  }
}
